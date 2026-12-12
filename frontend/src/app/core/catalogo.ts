import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Avisos } from './avisos';
import { mensajeError } from './http';
import { Categoria, GuardarProducto, Movimiento, Producto } from './modelos';

const SIN_CATEGORIA: Categoria = { codigo: '', nombre: 'Otros', color: '#57534e' };

@Injectable({ providedIn: 'root' })
export class Catalogo {
  private readonly http = inject(HttpClient);
  private readonly avisos = inject(Avisos);

  readonly productos = signal<Producto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly listo = signal(false);
  readonly porId = computed(() => new Map(this.productos().map((p) => [p.id, p])));
  private readonly porCodigo = computed(() => new Map(this.categorias().map((c) => [c.codigo, c])));

  categoria(codigo: string): Categoria {
    return this.porCodigo().get(codigo) ?? SIN_CATEGORIA;
  }

  async cargar(): Promise<void> {
    try {
      const [categorias, productos] = await Promise.all([
        this.categorias().length
          ? this.categorias()
          : firstValueFrom(this.http.get<Categoria[]>('/api/categorias')),
        firstValueFrom(this.http.get<Producto[]>('/api/productos')),
      ]);
      this.categorias.set(categorias);
      this.productos.set(productos);
      this.listo.set(true);
    } catch (e) {
      this.avisos.mostrar(mensajeError(e));
    }
  }

  filtrar(texto: string, categoria: string): Producto[] {
    const q = normalizar(texto);
    return this.productos().filter(
      (p) =>
        (!categoria || p.categoria === categoria) &&
        (!q || normalizar(`${p.sku} ${p.nombre} ${this.categoria(p.categoria).nombre}`).includes(q)),
    );
  }

  async siguienteSku(categoria: string): Promise<string> {
    const r = await firstValueFrom(
      this.http.get<{ sku: string }>('/api/productos/siguiente-sku', { params: { categoria } }),
    );
    return r.sku;
  }

  guardar(id: number | null, datos: GuardarProducto): Promise<Producto> {
    return firstValueFrom(
      id === null
        ? this.http.post<Producto>('/api/productos', datos)
        : this.http.put<Producto>(`/api/productos/${id}`, datos),
    );
  }

  subirFoto(id: number, foto: Blob): Promise<Producto> {
    const cuerpo = new FormData();
    cuerpo.append('foto', foto, 'foto.jpg');
    return firstValueFrom(this.http.put<Producto>(`/api/productos/${id}/foto`, cuerpo));
  }

  eliminar(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`/api/productos/${id}`));
  }

  movimientos(id: number): Promise<Movimiento[]> {
    return firstValueFrom(this.http.get<Movimiento[]>(`/api/productos/${id}/movimientos`));
  }
}

/** Sin mayúsculas ni acentos: "cafe" encuentra "Café". */
function normalizar(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
}
