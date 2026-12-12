import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Miniatura } from '../compartido/miniatura';
import { Catalogo } from '../core/catalogo';
import { Producto } from '../core/modelos';
import { ProductoDialogo } from './producto-dialogo';

@Component({
  selector: 'app-mercancia',
  imports: [CurrencyPipe, FormsModule, Miniatura, ProductoDialogo],
  template: `
    <header class="titulo">
      <h1>Mercancía</h1>
      <button type="button" class="pri" (click)="editando.set('nuevo')">Nuevo producto</button>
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
          <tr><th></th><th>Código</th><th>Producto</th><th>Categoría</th><th class="num">Precio</th><th class="num">Costo</th><th class="num">Existencia</th><th></th></tr>
        </thead>
        <tbody>
          @for (p of visibles(); track p.id) {
            <tr>
              <td><app-miniatura class="mini" [producto]="p" /></td>
              <td class="sku" data-l="Código">{{ p.sku }}</td>
              <td data-l="Producto"><b>{{ p.nombre }}</b></td>
              <td data-l="Categoría">{{ catalogo.categoria(p.categoria).nombre }}</td>
              <td class="num" data-l="Precio">{{ p.precio | currency }}</td>
              <td class="num" data-l="Costo">{{ p.costo | currency }}</td>
              <td class="num" data-l="Existencia" [class.low]="bajo(p)">
                {{ p.existencia }}{{ p.existencia === 0 ? ' · agotado' : bajo(p) ? ' · bajo' : '' }}
              </td>
              <td class="num"><button type="button" class="ghost" (click)="editando.set(p)">Editar</button></td>
            </tr>
          } @empty {
            <tr>
              <td colspan="8" class="empty">
                {{ !catalogo.listo() ? 'Cargando…' : c.productos ? 'Sin coincidencias.' : 'Aún no hay productos. Empieza con “Nuevo producto”.' }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (editando(); as e) {
      <app-producto-dialogo [producto]="e === 'nuevo' ? null : e" (cerrar)="cerrar()" />
    }
  `,
  styles: `
    button.fig { display: flex; flex-direction: column; text-align: left; font-weight: inherit; }
    button.fig[aria-pressed='true'] { outline: 2px solid var(--brand2); background: var(--card); color: inherit; }
    .bar { display: grid; grid-template-columns: minmax(0, 1fr) 220px; gap: 10px; margin-bottom: 14px; }
    .mini { width: 46px; height: 46px; border-radius: 8px; font-size: 12px; }
    @media (max-width: 600px) { .bar { grid-template-columns: 1fr; } }
  `,
})
export class MercanciaPagina {
  protected readonly catalogo = inject(Catalogo);
  protected readonly texto = signal('');
  protected readonly categoria = signal('');
  protected readonly soloBajos = signal(false);
  protected readonly editando = signal<Producto | 'nuevo' | null>(null);
  protected readonly bajo = (p: Producto) => p.existencia <= p.stockMinimo;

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

  protected cerrar(): void {
    this.editando.set(null);
    void this.catalogo.cargar();
  }
}
