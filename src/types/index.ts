export type EstadoPago = 'sin_pagar' | 'parcial' | 'pagado';
export type Tab = 'pedidos' | 'produccion' | 'gastos' | 'productos';
export type FiltroEstado = 'todos' | 'pagado' | 'parcial' | 'sin_pagar';

export interface ProductoCatalogo {
  id: string;
  nombre: string;
  precio: number;
}

export interface Pedido {
  id: string;
  persona: string;
  producto: string;
  fechaEntrega: string; // ISO date string YYYY-MM-DD
  total: number;
  abonado: number;
  falta: number;
  estadoPago: EstadoPago;
  armado: boolean;
  entregado: boolean;
  createdAt: string;
}

export interface Gasto {
  id: string;
  descripcion: string;
  monto: number;
  fecha: string; // ISO date string YYYY-MM-DD
  createdAt: string;
}
