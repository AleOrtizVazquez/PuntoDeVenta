export type Rol = 'ADMIN' | 'CAJERO';
export type FormaPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

export const FORMAS_PAGO: { valor: FormaPago; texto: string }[] = [
  { valor: 'EFECTIVO', texto: 'Efectivo' },
  { valor: 'TARJETA', texto: 'Tarjeta' },
  { valor: 'TRANSFERENCIA', texto: 'Transferencia' },
];
export const textoPago = (f: FormaPago) => FORMAS_PAGO.find((x) => x.valor === f)!.texto;

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
}

export interface Categoria {
  codigo: string;
  nombre: string;
  color: string;
}

export interface Producto {
  id: number;
  sku: string;
  nombre: string;
  categoria: string;
  precio: number;
  /** Solo llega a quien administra. */
  costo: number | null;
  existencia: number;
  stockMinimo: number;
  foto: string | null;
  version: number;
}

export interface GuardarProducto {
  sku: string;
  nombre: string;
  categoria: string;
  precio: number;
  costo: number;
  existencia: number;
  stockMinimo: number;
  version: number | null;
}

export interface Movimiento {
  id: number;
  tipo: 'ALTA' | 'AJUSTE' | 'VENTA';
  cantidad: number;
  existencia: number;
  ventaId: number | null;
  usuario: string | null;
  fecha: string;
}

export interface Venta {
  id: number;
  folio: string;
  fecha: string;
  cajero: string;
  cliente: string | null;
  detalles: { sku: string; nombre: string; precio: number; cantidad: number; importe: number }[];
  subtotal: number;
  descuentoPct: number;
  descuento: number;
  total: number;
  formaPago: FormaPago;
  recibido: number;
  cambio: number;
}

export interface Pagina<T> {
  elementos: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
}

export interface ResumenDia {
  fecha: string;
  total: number;
  tickets: number;
  articulos: number;
  porFormaPago: Record<FormaPago, number>;
  masVendidos: { sku: string; nombre: string; piezas: number; importe: number }[];
}
