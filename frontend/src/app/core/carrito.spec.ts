import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Carrito, calcularTotales } from './carrito';
import { Catalogo } from './catalogo';
import { Producto } from './modelos';

const producto = (datos: Partial<Producto> = {}): Producto => ({
  id: 1, sku: 'TAZ-001', nombre: 'Taza', categoria: 'TAZ', precio: 149.5, costo: null,
  existencia: 3, stockMinimo: 1, foto: null, version: 0, ...datos,
});

describe('calcularTotales', () => {
  it('redondea el descuento igual que el servidor', () => {
    expect(calcularTotales([{ producto: producto(), cantidad: 3 }], 15)).toEqual({
      articulos: 3, subtotal: 448.5, descuento: 67.28, total: 381.22,
    });
  });

  it('no arrastra errores de punto flotante', () => {
    expect(calcularTotales([{ producto: producto({ precio: 0.1 }), cantidad: 3 }], 0).total).toBe(0.3);
  });
});

describe('Carrito', () => {
  let carrito: Carrito;
  let catalogo: Catalogo;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    carrito = TestBed.inject(Carrito);
    catalogo = TestBed.inject(Catalogo);
    http = TestBed.inject(HttpTestingController);
    catalogo.productos.set([producto()]);
  });

  it('no permite agregar más que la existencia', () => {
    expect(carrito.cambiar(producto(), 3)).toBeTrue();
    expect(carrito.cambiar(producto(), 1)).toBeFalse();
    expect(carrito.totales().articulos).toBe(3);
  });

  it('quita la línea al llegar a cero', () => {
    carrito.cambiar(producto(), 1);
    carrito.cambiar(producto(), -1);
    expect(carrito.lineas()).toEqual([]);
  });

  it('toma el precio nuevo cuando el catálogo se actualiza', () => {
    carrito.cambiar(producto(), 1);
    catalogo.productos.set([producto({ precio: 200 })]);
    expect(carrito.totales().total).toBe(200);
  });

  it('avisa cuando el efectivo no alcanza', () => {
    carrito.cambiar(producto(), 1);
    expect(carrito.faltaEfectivo()).toBeFalse();
    carrito.recibido.set(100);
    expect(carrito.faltaEfectivo()).toBeTrue();
    carrito.recibido.set(200);
    expect(carrito.cambio()).toBe(50.5);
  });

  it('reintenta con la misma clave y la renueva si la venta cambia', async () => {
    const claves: string[] = [];
    const fallar = async () => {
      const cobro = carrito.cobrar();
      const req = http.expectOne('/api/ventas');
      claves.push(req.request.body.claveIdempotencia);
      req.error(new ProgressEvent('error'));
      await expectAsync(cobro).toBeRejected();
    };
    carrito.cambiar(producto(), 1);
    await fallar();
    await fallar();
    carrito.cambiar(producto(), 1);
    await fallar();
    expect(claves[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(claves[1]).toBe(claves[0]);
    expect(claves[2]).not.toBe(claves[0]);
    expect(carrito.lineas().length).toBe(1);
  });
});
