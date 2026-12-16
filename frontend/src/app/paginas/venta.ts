import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Confirmar } from '../compartido/confirmar';
import { Icono } from '../compartido/icono';
import { Miniatura } from '../compartido/miniatura';
import { Ticket } from '../compartido/ticket';
import { Avisos } from '../core/avisos';
import { Carrito } from '../core/carrito';
import { Catalogo } from '../core/catalogo';
import { mensajeError, sinRespuesta } from '../core/http';
import { FORMAS_PAGO, Producto, Venta } from '../core/modelos';
import { Sesion } from '../core/sesion';

@Component({
  selector: 'app-venta',
  imports: [CurrencyPipe, FormsModule, RouterLink, Confirmar, Icono, Miniatura, Ticket],
  templateUrl: './venta.html',
  styleUrl: './venta.css',
})
export class VentaPagina {
  protected readonly catalogo = inject(Catalogo);
  protected readonly carrito = inject(Carrito);
  protected readonly sesion = inject(Sesion);
  private readonly avisos = inject(Avisos);
  private readonly buscador = viewChild.required<ElementRef<HTMLInputElement>>('buscador');
  private readonly cuenta = viewChild.required<ElementRef<HTMLElement>>('cuenta');
  private readonly destruir = inject(DestroyRef);
  /** En celular el carrito queda abajo; el botón flotante se oculta cuando ya está a la vista. */
  protected readonly cuentaVisible = signal(false);

  protected readonly formasPago = FORMAS_PAGO;
  protected readonly texto = signal('');
  protected readonly categoria = signal('');
  protected readonly cobrando = signal(false);
  protected readonly vaciando = signal(false);
  protected readonly ticket = signal<Venta | null>(null);

  protected readonly visibles = computed(() => this.catalogo.filtrar(this.texto(), this.categoria()));
  protected readonly categorias = computed(() => {
    const usadas = new Set(this.catalogo.productos().map((p) => p.categoria));
    return this.catalogo.categorias().filter((c) => usadas.has(c.codigo));
  });

  constructor() {
    void this.catalogo.cargar();
    afterNextRender(() => {
      this.enfocar();
      const obs = new IntersectionObserver(([e]) => this.cuentaVisible.set(e.isIntersecting), { threshold: 0.15 });
      obs.observe(this.cuenta().nativeElement);
      this.destruir.onDestroy(() => obs.disconnect());
    });
  }

  protected verCuenta(): void {
    this.cuenta().nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Un lector de código de barras escribe el código y presiona Enter. */
  protected buscar(): void {
    const q = this.texto().trim();
    if (!q) return;
    const exacto = this.catalogo.productos().find((p) => p.sku === q.toUpperCase());
    const encontrados = exacto ? [exacto] : this.catalogo.filtrar(q, '');
    if (encontrados.length === 1) {
      this.agregar(encontrados[0]);
      this.texto.set('');
    } else {
      this.avisos.mostrar(encontrados.length ? 'Varias coincidencias: elige una' : `Código no encontrado: ${q}`);
    }
  }

  protected agregar(p: Producto): void {
    if (!this.carrito.cambiar(p, 1)) this.avisos.mostrar(`Sin existencia suficiente de ${p.nombre}`);
  }

  protected vaciar(si: boolean): void {
    if (si) this.carrito.vaciar();
    this.vaciando.set(false);
    this.enfocar();
  }

  protected async cobrar(): Promise<void> {
    this.cobrando.set(true);
    try {
      this.ticket.set(await this.carrito.cobrar());
    } catch (e) {
      this.avisos.mostrar(
        sinRespuesta(e)
          ? 'No se pudo confirmar la venta. Vuelve a presionar Cobrar sin cambiar nada: no se duplicará.'
          : mensajeError(e),
      );
    } finally {
      this.cobrando.set(false);
    }
    void this.catalogo.cargar();
  }

  protected nuevaVenta(): void {
    this.ticket.set(null);
    this.enfocar();
  }

  private enfocar(): void {
    this.buscador().nativeElement.focus();
  }
}
