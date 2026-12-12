import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Catalogo } from './catalogo';
import { FormaPago, Producto, Venta } from './modelos';

export interface Linea {
  producto: Producto;
  cantidad: number;
}

/** En centavos enteros, para coincidir siempre con el redondeo del servidor. */
export function calcularTotales(lineas: Linea[], descuentoPct: number) {
  const subtotal = lineas.reduce((s, l) => s + Math.round(l.producto.precio * 100) * l.cantidad, 0);
  const descuento = Math.round((subtotal * descuentoPct) / 100);
  return {
    articulos: lineas.reduce((s, l) => s + l.cantidad, 0),
    subtotal: subtotal / 100,
    descuento: descuento / 100,
    total: (subtotal - descuento) / 100,
  };
}

@Injectable({ providedIn: 'root' })
export class Carrito {
  private readonly http = inject(HttpClient);
  private readonly catalogo = inject(Catalogo);
  private readonly elegidos = signal<Linea[]>([]);
  private intento = { contenido: '', clave: '' };

  readonly descuento = signal<number | null>(0);
  readonly formaPago = signal<FormaPago>('EFECTIVO');
  readonly recibido = signal<number | null>(null);
  readonly cliente = signal('');

  /** Precio y existencia salen siempre del catálogo vigente. */
  readonly lineas = computed(() =>
    this.elegidos().map((l) => ({ ...l, producto: this.catalogo.porId().get(l.producto.id) ?? l.producto })),
  );
  readonly descuentoPct = computed(() =>
    Math.min(100, Math.max(0, Math.round(Number(this.descuento()) || 0))),
  );
  readonly totales = computed(() => calcularTotales(this.lineas(), this.descuentoPct()));
  readonly cambio = computed(() => Math.round(((this.recibido() ?? 0) - this.totales().total) * 100) / 100);
  readonly faltaEfectivo = computed(
    () => this.formaPago() === 'EFECTIVO' && this.recibido() !== null && this.cambio() < 0,
  );

  /** Devuelve false si no alcanza la existencia. */
  cambiar(producto: Producto, diferencia: number): boolean {
    const actual = this.elegidos().find((l) => l.producto.id === producto.id)?.cantidad ?? 0;
    const cantidad = actual + diferencia;
    const existencia = (this.catalogo.porId().get(producto.id) ?? producto).existencia;
    if (diferencia > 0 && cantidad > existencia) return false;
    this.elegidos.update((ls) =>
      actual === 0
        ? [...ls, { producto, cantidad }]
        : ls
            .map((l) => (l.producto.id === producto.id ? { ...l, cantidad } : l))
            .filter((l) => l.cantidad > 0),
    );
    return true;
  }

  vaciar(): void {
    this.elegidos.set([]);
    this.descuento.set(0);
    this.recibido.set(null);
    this.cliente.set('');
    this.formaPago.set('EFECTIVO');
  }

  async cobrar(): Promise<Venta> {
    const datos = {
      lineas: this.lineas().map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })),
      descuentoPct: this.descuentoPct(),
      formaPago: this.formaPago(),
      recibido: this.formaPago() === 'EFECTIVO' ? this.recibido() : null,
      cliente: this.cliente(),
      totalEsperado: this.totales().total,
    };
    // Reintentar la misma venta reutiliza la clave: el servidor la registra una sola vez.
    const contenido = JSON.stringify(datos);
    if (contenido !== this.intento.contenido) this.intento = { contenido, clave: uuid() };
    const venta = await firstValueFrom(
      this.http.post<Venta>('/api/ventas', { ...datos, claveIdempotencia: this.intento.clave }),
    );
    this.intento = { contenido: '', clave: '' };
    this.vaciar();
    return venta;
  }
}

/** crypto.randomUUID no existe cuando la caja entra por http a la IP de la red local. */
function uuid(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
