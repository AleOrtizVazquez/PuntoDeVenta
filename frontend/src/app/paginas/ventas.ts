import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Ticket } from '../compartido/ticket';
import { Avisos } from '../core/avisos';
import { mensajeError } from '../core/http';
import { FORMAS_PAGO, Pagina, ResumenDia, Venta, textoPago } from '../core/modelos';

@Component({
  selector: 'app-ventas',
  imports: [CurrencyPipe, DatePipe, FormsModule, Ticket],
  template: `
    <header class="titulo">
      <h1>Ventas del día</h1>
      @if (resumen(); as r) {
        <label class="fecha">Día
          <input type="date" [ngModel]="r.fecha" [max]="hoy()" (ngModelChange)="cargarResumen($event)" />
        </label>
      }
    </header>

    @if (resumen(); as r) {
      <div class="figs">
        <div class="fig"><b>{{ r.total | currency }}</b><span>vendido</span></div>
        <div class="fig"><b>{{ r.tickets }}</b><span>tickets · promedio {{ (r.tickets ? r.total / r.tickets : 0) | currency }}</span></div>
        <div class="fig"><b>{{ r.articulos }}</b><span>artículos</span></div>
        <div class="fig pagos">
          @for (f of formasPago; track f.valor) {
            <div><span>{{ f.texto }}</span><strong>{{ r.porFormaPago[f.valor] | currency }}</strong></div>
          }
        </div>
      </div>

      <h2>Más vendidos</h2>
      <div class="top">
        @for (m of r.masVendidos; track m.sku) {
          <div>
            <span><b>{{ m.nombre }}</b>&ngsp;<span class="sku note">{{ m.sku }}</span></span>
            <span class="pista"><span [style.width.%]="(m.piezas / mayor()) * 100"></span></span>
            <span class="dato">{{ m.piezas }} pzs · {{ m.importe | currency }}</span>
          </div>
        } @empty {
          <p class="note">Sin ventas ese día.</p>
        }
      </div>
    }

    @if (pagina(); as p) {
      <h2>Todos los tickets</h2>
      <div class="tw">
        <table class="stack">
          <thead>
            <tr><th>Folio</th><th>Fecha</th><th>Artículos</th><th>Cajero</th><th>Pago</th><th class="num">Total</th><th></th></tr>
          </thead>
          <tbody>
            @for (v of p.elementos; track v.id) {
              <tr>
                <td class="sku" data-l="Folio">{{ v.folio }}</td>
                <td data-l="Fecha">{{ v.fecha | date: 'dd/MM/yy HH:mm' }}</td>
                <td data-l="Artículos">{{ articulos(v) }}</td>
                <td data-l="Cajero">{{ v.cajero }}</td>
                <td data-l="Pago">{{ textoPago(v.formaPago) }}</td>
                <td class="num" data-l="Total"><b>{{ v.total | currency }}</b></td>
                <td class="num"><button type="button" class="ghost" (click)="ticket.set(v)">Ver ticket</button></td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="empty">Sin ventas registradas.</td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (p.totalPaginas > 1) {
        <div class="paginas">
          <button type="button" class="ghost" [disabled]="p.pagina === 0" (click)="cargarPagina(p.pagina - 1)">Más recientes</button>
          <span>Página {{ p.pagina + 1 }} de {{ p.totalPaginas }}</span>
          <button type="button" class="ghost" [disabled]="p.pagina + 1 >= p.totalPaginas" (click)="cargarPagina(p.pagina + 1)">Anteriores</button>
        </div>
      }
    }

    @if (ticket(); as v) {
      <app-ticket [venta]="v" (cerrar)="ticket.set(null)" />
    }
  `,
  styles: `
    .fecha { display: flex; align-items: center; gap: 10px; }
    .pagos { display: grid; gap: 2px; align-content: center; }
    .pagos div { display: flex; justify-content: space-between; gap: 12px; }
    .top { display: grid; gap: 8px; }
    .top > div { display: grid; grid-template-columns: minmax(0, 19em) minmax(0, 1fr) 11em; gap: 14px; align-items: center; }
    .pista { background: var(--soft); border-radius: 6px; height: 18px; overflow: hidden; }
    .pista span { display: block; height: 100%; background: var(--acc); border-radius: 6px; }
    .dato { text-align: right; font-variant-numeric: tabular-nums; }
    .paginas { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 16px; }
    @media (max-width: 700px) {
      .top > div { grid-template-columns: 1fr auto; }
      .pista { grid-row: 2; grid-column: 1 / -1; }
    }
  `,
})
export class VentasPagina {
  private readonly http = inject(HttpClient);
  private readonly avisos = inject(Avisos);
  protected readonly formasPago = FORMAS_PAGO;
  protected readonly textoPago = textoPago;
  protected readonly resumen = signal<ResumenDia | null>(null);
  protected readonly pagina = signal<Pagina<Venta> | null>(null);
  protected readonly ticket = signal<Venta | null>(null);
  /** Lo define el servidor, según la zona horaria de la tienda. */
  protected readonly hoy = signal('');
  protected readonly mayor = computed(() => this.resumen()?.masVendidos[0]?.piezas ?? 1);

  constructor() {
    void this.cargarResumen();
    void this.cargarPagina(0);
  }

  protected async cargarResumen(fecha?: string): Promise<void> {
    if (fecha === '') return;
    await this.intentar(async () => {
      const r = await firstValueFrom(
        this.http.get<ResumenDia>('/api/reportes/dia', { params: fecha ? { fecha } : {} }),
      );
      if (!fecha) this.hoy.set(r.fecha);
      this.resumen.set(r);
    });
  }

  protected cargarPagina(pagina: number): Promise<void> {
    return this.intentar(async () =>
      this.pagina.set(await firstValueFrom(this.http.get<Pagina<Venta>>('/api/ventas', { params: { pagina } }))),
    );
  }

  protected articulos(v: Venta): string {
    const nombres = v.detalles.map((d) => `${d.cantidad} × ${d.nombre}`);
    return nombres.length > 2 ? `${nombres.slice(0, 2).join(', ')} y ${nombres.length - 2} más` : nombres.join(', ');
  }

  private async intentar(accion: () => Promise<void>): Promise<void> {
    try {
      await accion();
    } catch (e) {
      this.avisos.mostrar(mensajeError(e));
    }
  }
}
