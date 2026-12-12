import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CodigoBarras } from '../compartido/codigo-barras';
import { Confirmar } from '../compartido/confirmar';
import { Dialogo } from '../compartido/dialogo';
import { imprimir } from '../compartido/imprimir';
import { Avisos } from '../core/avisos';
import { Catalogo } from '../core/catalogo';
import { mensajeError } from '../core/http';
import { Movimiento, Producto } from '../core/modelos';

const TIPOS = { ALTA: 'Alta', AJUSTE: 'Ajuste', VENTA: 'Venta' };

@Component({
  selector: 'app-producto-dialogo',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, CodigoBarras, Confirmar, Dialogo],
  template: `
    <app-dialogo [titulo]="producto() ? 'Editar producto' : 'Nuevo producto'" (cerrar)="cerrar.emit()">
      <form [formGroup]="form" (ngSubmit)="guardar()">
        <div class="cols">
          <div class="fields">
            <label class="w">Nombre<input formControlName="nombre" maxlength="80" /></label>
            <label>Categoría
              <select formControlName="categoria" (change)="proponerSku()">
                @for (c of catalogo.categorias(); track c.codigo) {
                  <option [value]="c.codigo">{{ c.nombre }}</option>
                }
              </select>
            </label>
            <label>Código<input class="sku" formControlName="sku" maxlength="20" [readonly]="!!producto()" /></label>
            <label>Precio de venta<input type="number" min="0" step="0.01" inputmode="decimal" formControlName="precio" /></label>
            <label>Costo<input type="number" min="0" step="0.01" inputmode="decimal" formControlName="costo" /></label>
            <label>Existencia<input type="number" min="0" step="1" inputmode="numeric" formControlName="existencia" /></label>
            <label>Avisar cuando queden<input type="number" min="0" step="1" inputmode="numeric" formControlName="stockMinimo" /></label>
            <label class="w">Foto (opcional)<input type="file" accept="image/*" (change)="elegirFoto($event)" /></label>
          </div>
          <div>
            <div class="label" #etiqueta>
              <div class="lb">RENATA</div>
              <div class="ln">{{ valor().nombre || 'Nombre del producto' }}</div>
              <div class="lp">{{ valor().precio ?? 0 | currency }}</div>
              @if (valor().sku; as sku) {
                <app-codigo-barras [codigo]="sku" />
                <div class="lc">{{ sku.toUpperCase() }}</div>
              }
            </div>
            <button type="button" class="ghost ancho" (click)="imprimir(etiqueta)">Imprimir etiqueta</button>
          </div>
        </div>

        @if (movimientos().length) {
          <details>
            <summary>Movimientos de existencia</summary>
            <table>
              <thead><tr><th>Fecha</th><th>Motivo</th><th>Quién</th><th class="num">Cambio</th><th class="num">Quedó</th></tr></thead>
              <tbody>
                @for (m of movimientos(); track m.id) {
                  <tr>
                    <td>{{ m.fecha | date: 'dd/MM/yy HH:mm' }}</td>
                    <td>{{ tipos[m.tipo] }}</td>
                    <td>{{ m.usuario ?? 'Sistema' }}</td>
                    <td class="num">{{ m.cantidad > 0 ? '+' : '' }}{{ m.cantidad }}</td>
                    <td class="num">{{ m.existencia }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </details>
        }

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <div class="foot">
          @if (producto()) {
            <button type="button" class="del" (click)="eliminando.set(true)">Eliminar</button>
          }
          <button type="button" class="ghost" (click)="cerrar.emit()">Cancelar</button>
          <button class="pri" [disabled]="ocupado()">{{ ocupado() ? 'Guardando…' : 'Guardar' }}</button>
        </div>
      </form>
    </app-dialogo>

    @if (eliminando()) {
      <app-confirmar titulo="Eliminar producto" accion="Eliminar"
        [mensaje]="'“' + producto()!.nombre + '” dejará de aparecer en caja y mercancía. Las ventas anteriores se conservan.'"
        (respuesta)="eliminar($event)" />
    }
  `,
  styles: `
    form { display: grid; gap: 18px; }
    .cols { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 22px; }
    .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-content: start; }
    .w { grid-column: 1 / -1; }
    input.sku { text-transform: uppercase; }
    input[readonly] { background: var(--soft); }
    .ancho { width: 100%; margin-top: 10px; }
    summary { cursor: pointer; font-weight: 700; padding-block: 6px; }
    details table { font-size: 14px; }
    @media (max-width: 680px) { .cols { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class ProductoDialogo implements OnInit {
  readonly producto = input.required<Producto | null>();
  readonly cerrar = output<void>();
  protected readonly catalogo = inject(Catalogo);
  private readonly avisos = inject(Avisos);

  protected readonly tipos = TIPOS;
  protected readonly imprimir = imprimir;
  protected readonly movimientos = signal<Movimiento[]>([]);
  protected readonly error = signal('');
  protected readonly ocupado = signal(false);
  protected readonly eliminando = signal(false);
  private foto: Blob | null = null;

  private static readonly numero = [Validators.required, Validators.min(0)];
  private static readonly entero = [...ProductoDialogo.numero, Validators.pattern(/^\d+$/)];
  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    categoria: 'PEL',
    sku: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{3,20}$/)]],
    precio: [null as number | null, ProductoDialogo.numero],
    costo: [0, ProductoDialogo.numero],
    existencia: [1, ProductoDialogo.entero],
    stockMinimo: [2, ProductoDialogo.entero],
  });
  protected readonly valor = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.error.set(''));
  }

  ngOnInit(): void {
    const p = this.producto();
    if (p) {
      this.form.patchValue({ ...p, costo: p.costo ?? 0 });
      this.catalogo.movimientos(p.id).then((m) => this.movimientos.set(m), () => {});
    } else {
      void this.proponerSku();
    }
  }

  protected async proponerSku(): Promise<void> {
    const { categoria, sku } = this.form.controls;
    // Respeta un código escrito a mano.
    if (this.producto() || sku.dirty) return;
    const pedida = categoria.value;
    try {
      const propuesto = await this.catalogo.siguienteSku(pedida);
      if (pedida === categoria.value && !sku.dirty) sku.setValue(propuesto);
    } catch {
      // Sin propuesta se puede escribir a mano.
    }
  }

  protected async elegirFoto(e: Event): Promise<void> {
    const archivo = (e.target as HTMLInputElement).files?.[0];
    this.foto = null;
    if (!archivo) return;
    try {
      this.foto = await reducir(archivo);
    } catch {
      this.error.set('No se pudo leer la imagen. Prueba con una foto JPG o PNG.');
    }
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados.');
      return;
    }
    this.ocupado.set(true);
    this.error.set('');
    const p = this.producto();
    const datos = this.form.getRawValue();
    try {
      const guardado = await this.catalogo.guardar(p?.id ?? null, {
        ...datos,
        precio: datos.precio!,
        version: p?.version ?? null,
      });
      this.avisos.mostrar(`Guardado ${guardado.sku}`);
      if (this.foto) {
        await this.catalogo.subirFoto(guardado.id, this.foto).catch((e) =>
          this.avisos.mostrar(`El producto se guardó, pero la foto no: ${mensajeError(e)}`),
        );
      }
      this.cerrar.emit();
    } catch (e) {
      this.error.set(mensajeError(e));
    } finally {
      this.ocupado.set(false);
    }
  }

  protected async eliminar(si: boolean): Promise<void> {
    this.eliminando.set(false);
    if (!si) return;
    try {
      await this.catalogo.eliminar(this.producto()!.id);
      this.avisos.mostrar('Producto eliminado');
      this.cerrar.emit();
    } catch (e) {
      this.error.set(mensajeError(e));
    }
  }
}

/** Las fotos de celular pesan varios MB; en caja basta una imagen pequeña. */
async function reducir(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 480 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const ctx = lienzo.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal()), 'image/jpeg', 0.8));
}
