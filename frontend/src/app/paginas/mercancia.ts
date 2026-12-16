import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Miniatura } from '../compartido/miniatura';
import { Catalogo } from '../core/catalogo';
import { Producto } from '../core/modelos';
import { EtiquetasDialogo } from './etiquetas-dialogo';
import { ProductoDialogo } from './producto-dialogo';

@Component({
  selector: 'app-mercancia',
  imports: [CurrencyPipe, EtiquetasDialogo, FormsModule, Miniatura, ProductoDialogo],
  template: `
    <header class="titulo">
      <h1>Mercancía</h1>
      <div class="acciones">
        <button type="button" class="ghost" (click)="imprimiendo.set(true)" [disabled]="!seleccion().size">
          Imprimir etiquetas{{ seleccion().size ? ' (' + seleccion().size + ')' : '' }}
        </button>
        <button type="button" class="pri" (click)="editando.set('nuevo')">Nuevo producto</button>
      </div>
    </header>

    @let c = cifras();
    <div class="figs">
      <div class="fig"><b>{{ c.productos }}</b><span>productos</span></div>
      <div class="fig"><b>{{ c.piezas }}</b><span>piezas en existencia</span></div>
      <div class="fig"><b>{{ c.costo | currency }}</b><span>a costo · {{ c.venta | currency }} a precio de venta</span></div>
      <button type="button" class="fig" [attr.aria-pressed]="soloBajos()" (click)="soloBajos.set(!soloBajos())">
        <b [class.low]="c.bajos">{{ c.bajos }}</b><span>{{ soloBajos() ? 'por resurtir · ver todo' : 'por resurtir · ver cuáles' }}</span>
      </button>
    </div>

    <div class="bar">
      <input [(ngModel)]="texto" placeholder="Buscar por código, nombre o categoría" aria-label="Buscar en mercancía" />
      <select [(ngModel)]="categoria" aria-label="Categoría">
        <option value="">Todas las categorías</option>
        @for (c of catalogo.categorias(); track c.codigo) {
          <option [value]="c.codigo">{{ c.nombre }}</option>
        }
      </select>
    </div>

    <div class="tw">
      <table class="stack">
        <thead>
          <tr>
            <th class="chk">
              <input type="checkbox" aria-label="Seleccionar todos los que se muestran" [checked]="todosMarcados()"
                [indeterminate]="!todosMarcados() && algunoMarcado()" (change)="marcarTodos($any($event.target).checked)" />
            </th>
            <th></th><th>Código</th><th>Producto</th><th>Categoría</th><th class="num">Precio</th><th class="num">Costo</th><th class="num">Existencia</th><th></th></tr>
        </thead>
        <tbody>
          @for (p of visibles(); track p.id) {
            <tr [class.sel]="seleccion().has(p.id)">
              <td class="chk">
                <input type="checkbox" [attr.aria-label]="'Seleccionar ' + p.nombre" [checked]="seleccion().has(p.id)" (change)="marcar(p)" />
              </td>
              <td class="c-mini"><app-miniatura class="mini" [producto]="p" /></td>
              <td class="sku c-sku" data-l="Código">{{ p.sku }}</td>
              <td class="c-nom" data-l="Producto"><b>{{ p.nombre }}</b></td>
              <td class="c-cat" data-l="Categoría">{{ catalogo.categoria(p.categoria).nombre }}</td>
              <td class="num c-pre" data-l="Precio">{{ p.precio | currency }}</td>
              <td class="num c-cos" data-l="Costo">{{ p.costo | currency }}</td>
              <td class="num c-exi" data-l="Existencia" [class.low]="bajo(p)">
                {{ p.existencia }}{{ p.existencia === 0 ? ' · agotado' : bajo(p) ? ' · bajo' : '' }}
              </td>
              <td class="num c-edi"><button type="button" class="ghost" (click)="editando.set(p)">Editar</button></td>
            </tr>
          } @empty {
            <tr>
              <td colspan="9" class="empty">
                {{ !catalogo.listo() ? 'Cargando…' : c.productos ? 'Sin coincidencias.' : 'Aún no hay productos. Empieza con “Nuevo producto”.' }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (seleccion().size) {
      <div class="barra-sel" role="status">
        <span><b>{{ seleccion().size }}</b> {{ seleccion().size === 1 ? 'producto seleccionado' : 'productos seleccionados' }}</span>
        <button type="button" class="ghost" (click)="limpiar()">Quitar selección</button>
        <button type="button" class="pri" (click)="imprimiendo.set(true)">Imprimir etiquetas</button>
      </div>
    }

    @if (imprimiendo()) {
      <app-etiquetas-dialogo [productos]="seleccionados()" (cerrar)="imprimiendo.set(false)" />
    }

    @if (editando(); as e) {
      <app-producto-dialogo [producto]="e === 'nuevo' ? null : e" (cerrar)="cerrar()" />
    }
  `,
  styles: `
    button.fig { display: flex; flex-direction: column; text-align: left; font-weight: inherit; }
    button.fig[aria-pressed='true'] { outline: 2px solid var(--brand2); background: var(--card); color: inherit; }
    .bar { display: grid; grid-template-columns: minmax(0, 1fr) 220px; gap: 10px; margin-bottom: 14px; }
    .acciones { display: flex; gap: 8px; flex-wrap: wrap; }
    .chk { width: 44px; padding-right: 0; }
    .chk input { width: 20px; min-height: 20px; height: 20px; accent-color: var(--brand); cursor: pointer; }
    tr.sel td { background: color-mix(in srgb, var(--soft) 60%, transparent); }
    .barra-sel { position: sticky; bottom: 16px; margin-top: 16px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 12px 10px 18px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--sombra-alta); }
    .barra-sel span { margin-right: auto; }
    .mini { width: 46px; height: 46px; border-radius: 8px; font-size: 12px; }
    @media (max-width: 600px) { .bar { grid-template-columns: 1fr; } }
    /* Celular: cada producto en una tarjeta compacta. */
    @media (max-width: 700px) {
      .titulo { flex-wrap: nowrap; }
      .acciones .ghost { display: none; }
      tbody tr {
        display: grid; grid-template-columns: 30px 56px minmax(0, 1fr) auto; column-gap: 10px; row-gap: 2px;
        align-items: center; padding: 12px 14px 12px 10px;
      }
      tbody td, .stack td[data-l] { display: block; padding: 0; border: 0; }
      .stack td[data-l]::before { content: none; }
      .c-cat, .c-cos { display: none !important; }
      td.chk { grid-row: 1 / 4; grid-column: 1; width: auto; }
      .c-mini { grid-row: 1 / 4; grid-column: 2; }
      .mini { width: 56px; height: 56px; border-radius: 12px; }
      .c-nom { grid-row: 1; grid-column: 3 / 5; line-height: 1.25; }
      .c-sku { grid-row: 2; grid-column: 3; font-size: 12px; color: var(--mut); }
      .c-pre { grid-row: 2; grid-column: 4; font-weight: 800; color: var(--brand2); }
      .c-exi { grid-row: 3; grid-column: 3; text-align: left; font-size: 13px; }
      .stack td.c-exi[data-l]::before { content: 'Existencia '; display: inline; font: inherit; font-weight: 400; color: var(--mut); }
      tr.sel { background: color-mix(in srgb, var(--soft) 60%, transparent); }
      tr.sel td { background: transparent; }
      .c-edi { grid-row: 3; grid-column: 4; }
      .c-edi button { min-height: 34px; padding: 0 12px; font-size: 13px; }
      .barra-sel { bottom: calc(84px + env(safe-area-inset-bottom)); z-index: 25; flex-wrap: nowrap; padding: 8px 8px 8px 14px; font-size: 14px; }
      .barra-sel .pri { min-height: 40px; padding: 0 14px; white-space: nowrap; }
      .barra-sel .ghost { display: none; }
    }
  `,
})
export class MercanciaPagina {
  protected readonly catalogo = inject(Catalogo);
  protected readonly texto = signal('');
  protected readonly categoria = signal('');
  protected readonly soloBajos = signal(false);
  protected readonly editando = signal<Producto | 'nuevo' | null>(null);
  protected readonly bajo = (p: Producto) => p.existencia <= p.stockMinimo;
  protected readonly seleccion = signal(new Set<number>());
  protected readonly imprimiendo = signal(false);
  protected readonly seleccionados = computed(() => this.catalogo.productos().filter((p) => this.seleccion().has(p.id)));
  protected readonly todosMarcados = computed(() => this.visibles().length > 0 && this.visibles().every((p) => this.seleccion().has(p.id)));
  protected readonly algunoMarcado = computed(() => this.visibles().some((p) => this.seleccion().has(p.id)));

  protected readonly visibles = computed(() =>
    this.catalogo.filtrar(this.texto(), this.categoria()).filter((p) => !this.soloBajos() || this.bajo(p)),
  );
  protected readonly cifras = computed(() => {
    const ps = this.catalogo.productos();
    const suma = (f: (p: Producto) => number) => ps.reduce((s, p) => s + f(p), 0);
    return {
      productos: ps.length,
      piezas: suma((p) => p.existencia),
      costo: suma((p) => p.existencia * (p.costo ?? 0)),
      venta: suma((p) => p.existencia * p.precio),
      bajos: ps.filter(this.bajo).length,
    };
  });

  constructor() {
    void this.catalogo.cargar();
  }

  protected marcar(p: Producto): void {
    this.seleccion.update((s) => {
      const n = new Set(s);
      if (!n.delete(p.id)) n.add(p.id);
      return n;
    });
  }

  protected marcarTodos(marcar: boolean): void {
    this.seleccion.update((s) => {
      const n = new Set(s);
      for (const p of this.visibles()) {
        if (marcar) n.add(p.id);
        else n.delete(p.id);
      }
      return n;
    });
  }

  protected limpiar(): void {
    this.seleccion.set(new Set());
  }

  protected cerrar(): void {
    this.editando.set(null);
    void this.catalogo.cargar();
  }
}
