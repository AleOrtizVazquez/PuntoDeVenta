import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import { CodigoBarras } from '../compartido/codigo-barras';
import { Dialogo } from '../compartido/dialogo';
import { imprimir } from '../compartido/imprimir';
import { Producto } from '../core/modelos';

/** Cabe en una hoja carta: 3 columnas × 8 renglones. */
const POR_HOJA = 24;
const MAXIMO = 500;

@Component({
  selector: 'app-etiquetas-dialogo',
  imports: [CurrencyPipe, CodigoBarras, Dialogo],
  template: `
    <app-dialogo titulo="Hoja de etiquetas" (cerrar)="cerrar.emit()">
      <div class="cols">
        <section class="lista">
          <div class="atajos">
            <span class="note">¿Cuántas de cada una?</span>
            <button type="button" class="ghost" (click)="todas(1)">Una de cada</button>
            <button type="button" class="ghost" (click)="porExistencia()">Una por pieza</button>
          </div>
          @for (p of productos(); track p.id) {
            <div class="fila">
              <div>
                <b>{{ p.nombre }}</b>
                <span class="note"><span class="sku">{{ p.sku }}</span> · {{ p.existencia }} en existencia</span>
              </div>
              <div class="qty">
                <button type="button" [attr.aria-label]="'Una menos de ' + p.nombre" (click)="sumar(p, -1)">−</button>
                <input type="number" min="0" [max]="maximo" inputmode="numeric" [value]="cantidad(p)"
                  [attr.aria-label]="'Etiquetas de ' + p.nombre" (change)="poner(p, $event)" />
                <button type="button" [attr.aria-label]="'Una más de ' + p.nombre" (click)="sumar(p, 1)">+</button>
              </div>
            </div>
          }
        </section>

        <section class="vista">
          <p class="note sin-margen">
            {{ etiquetas().length }} etiquetas · {{ hojas() }} {{ hojas() === 1 ? 'hoja carta' : 'hojas carta' }}
          </p>
          <div class="papel">
            <div class="hoja" #hoja>
              @for (p of etiquetas(); track $index) {
                <div class="label">
                  <div class="lb">RENATA</div>
                  <div class="ln">{{ p.nombre }}</div>
                  <div class="lp">{{ p.precio | currency }}</div>
                  <app-codigo-barras [codigo]="p.sku" />
                  <div class="lc">{{ p.sku.toUpperCase() }}</div>
                </div>
              }
            </div>
          </div>
        </section>
      </div>
      <div class="foot">
        <button type="button" class="ghost" (click)="cerrar.emit()">Cancelar</button>
        <button type="button" class="pri" [disabled]="!etiquetas().length" (click)="imprimir(hoja)">
          Imprimir {{ etiquetas().length }} etiquetas
        </button>
      </div>
    </app-dialogo>
  `,
  styles: `
    .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 20px; }
    .lista { display: grid; gap: 8px; align-content: start; max-height: 60dvh; overflow: auto; padding-right: 4px; }
    .atajos { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 4px; }
    .atajos .note { margin-right: auto; }
    .atajos button { min-height: 36px; font-size: 14px; }
    .fila { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--line); }
    .fila b { display: block; line-height: 1.25; }
    .fila .note { font-size: 13px; }
    .qty { display: flex; align-items: center; gap: 4px; flex: none; }
    .qty button { min-height: 36px; width: 36px; padding: 0; }
    .qty input { width: 64px; min-height: 36px; text-align: center; padding: 4px; }
    .vista { display: grid; gap: 8px; align-content: start; }
    .papel { background: #fff; border: 1px solid var(--line); border-radius: 10px; max-height: 60dvh; overflow: auto; }
    @media (max-width: 760px) { .cols { grid-template-columns: 1fr; } }
  `,
})
export class EtiquetasDialogo {
  readonly productos = input.required<Producto[]>();
  readonly cerrar = output<void>();
  protected readonly imprimir = imprimir;
  protected readonly maximo = MAXIMO;

  private readonly cantidades = signal(new Map<number, number>());
  protected readonly cantidad = (p: Producto) => this.cantidades().get(p.id) ?? 1;

  protected readonly etiquetas = computed(() =>
    this.productos().flatMap((p) => Array.from({ length: this.cantidad(p) }, () => p)),
  );
  protected readonly hojas = computed(() => Math.max(1, Math.ceil(this.etiquetas().length / POR_HOJA)));

  private fijar(p: Producto, n: number): void {
    const valor = Math.min(MAXIMO, Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)));
    this.cantidades.update((m) => new Map(m).set(p.id, valor));
  }

  protected sumar(p: Producto, delta: number): void {
    this.fijar(p, this.cantidad(p) + delta);
  }

  protected poner(p: Producto, e: Event): void {
    const input = e.target as HTMLInputElement;
    this.fijar(p, input.valueAsNumber);
    input.value = String(this.cantidad(p));
  }

  protected todas(n: number): void {
    this.cantidades.set(new Map(this.productos().map((p) => [p.id, n])));
  }

  protected porExistencia(): void {
    this.cantidades.set(new Map(this.productos().map((p) => [p.id, Math.min(MAXIMO, p.existencia)])));
  }
}
