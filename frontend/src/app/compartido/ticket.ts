import { CurrencyPipe, DatePipe, formatCurrency, formatDate } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { Avisos } from '../core/avisos';
import { Venta, textoPago } from '../core/modelos';
import { CodigoBarras } from './codigo-barras';
import { Dialogo } from './dialogo';
import { imprimir } from './imprimir';

@Component({
  selector: 'app-ticket',
  imports: [CurrencyPipe, DatePipe, CodigoBarras, Dialogo],
  template: `
    @let v = venta();
    <app-dialogo titulo="Ticket" [angosto]="true" (cerrar)="cerrar.emit()">
      <div class="ticket" #papel>
        <h4>RENATA</h4>
        <div class="c">Tienda de regalos</div>
        <hr />
        <div class="r"><span>Folio</span><span>{{ v.folio }}</span></div>
        <div class="r"><span>Fecha</span><span>{{ v.fecha | date: 'dd/MM/yyyy HH:mm' }}</span></div>
        <div class="r"><span>Atendió</span><span>{{ v.cajero }}</span></div>
        @if (v.cliente) {
          <div class="r"><span>Cliente</span><span>{{ v.cliente }}</span></div>
        }
        <hr />
        @for (d of v.detalles; track $index) {
          <div class="r"><span>{{ d.cantidad }} × {{ d.nombre }}</span><span>{{ d.importe | currency }}</span></div>
        }
        <hr />
        <div class="r"><span>Subtotal</span><span>{{ v.subtotal | currency }}</span></div>
        @if (v.descuento) {
          <div class="r"><span>Descuento {{ v.descuentoPct }}%</span><span>−{{ v.descuento | currency }}</span></div>
        }
        <div class="r t"><span>TOTAL</span><span>{{ v.total | currency }}</span></div>
        <div class="r"><span>Pago</span><span>{{ textoPago(v.formaPago) }}</span></div>
        @if (v.formaPago === 'EFECTIVO') {
          <div class="r"><span>Recibido</span><span>{{ v.recibido | currency }}</span></div>
          <div class="r"><span>Cambio</span><span>{{ v.cambio | currency }}</span></div>
        }
        <hr />
        <div class="c">¡Gracias por tu compra!</div>
        <app-codigo-barras [codigo]="v.folio" />
      </div>
      <div class="foot">
        <button type="button" class="ghost" (click)="copiar()">Copiar texto</button>
        <button type="button" class="ghost" (click)="imprimir(papel)">Imprimir</button>
        <button type="button" class="pri" (click)="cerrar.emit()">{{ accion() }}</button>
      </div>
    </app-dialogo>
  `,
})
export class Ticket {
  readonly venta = input.required<Venta>();
  readonly accion = input('Cerrar');
  readonly cerrar = output<void>();
  private readonly avisos = inject(Avisos);
  protected readonly textoPago = textoPago;
  protected readonly imprimir = imprimir;

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.texto());
      this.avisos.mostrar('Ticket copiado');
    } catch {
      this.avisos.mostrar('El navegador no permitió copiar');
    }
  }

  private texto(): string {
    const v = this.venta();
    const $ = (n: number) => formatCurrency(n, 'es-MX', '$');
    return [
      'RENATA - Regalos',
      `Folio ${v.folio}`,
      formatDate(v.fecha, 'dd/MM/yyyy HH:mm', 'es-MX'),
      v.cliente && `Cliente: ${v.cliente}`,
      '---',
      ...v.detalles.map((d) => `${d.cantidad} x ${d.nombre}  ${$(d.importe)}`),
      '---',
      `Subtotal ${$(v.subtotal)}`,
      v.descuento && `Descuento ${v.descuentoPct}% -${$(v.descuento)}`,
      `TOTAL ${$(v.total)}`,
      `Pago: ${textoPago(v.formaPago)}`,
      v.formaPago === 'EFECTIVO' && `Recibido ${$(v.recibido)}  Cambio ${$(v.cambio)}`,
      '¡Gracias por tu compra!',
    ].filter(Boolean).join('\n');
  }
}
