import React from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Pedido, ProductoCatalogo, FiltroEstado } from '../../types';
import { formatPeso } from '../../lib/utils';
import EstadoBadge from '../ui/EstadoBadge';

interface Props {
  pedidos: Pedido[];
  pedidosFiltrados: Pedido[];
  pedidosPorDia: Record<string, number>;
  productos: ProductoCatalogo[];
  filtroEstado: FiltroEstado;
  setFiltroEstado: (v: FiltroEstado) => void;
  filtroProducto: string;
  setFiltroProducto: (v: string) => void;
  filtroFecha: string;
  setFiltroFecha: (v: string) => void;
  buscarPersona: string;
  setBuscarPersona: (v: string) => void;
  formPersona: string;
  setFormPersona: (v: string) => void;
  formProducto: string;
  setFormProducto: (v: string) => void;
  formFecha: string;
  setFormFecha: (v: string) => void;
  formAbonado: number | '';
  setFormAbonado: (v: number | '') => void;
  formGuardando: boolean;
  getProd: (id: string) => ProductoCatalogo | undefined;
  onGuardar: (e: React.FormEvent) => void;
  onEliminar: (id: string) => void;
  onEdit: (p: Pedido) => void;
}

export default function TabPedidos({
  pedidos, pedidosFiltrados, pedidosPorDia, productos,
  filtroEstado, setFiltroEstado, filtroProducto, setFiltroProducto,
  filtroFecha, setFiltroFecha, buscarPersona, setBuscarPersona,
  formPersona, setFormPersona, formProducto, setFormProducto,
  formFecha, setFormFecha, formAbonado, setFormAbonado, formGuardando,
  getProd, onGuardar, onEliminar, onEdit,
}: Props) {
  const hayFiltros = filtroEstado !== 'todos' || filtroProducto !== 'todos' || filtroFecha || buscarPersona;

  return (
    <div className="space-y-6">
      {/* Formulario nuevo pedido */}
      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Nuevo Pedido</h2>
        <form onSubmit={onGuardar} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Persona</label>
            <input
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Nombre del cliente"
              value={formPersona}
              onChange={(e) => setFormPersona(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Producto</label>
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={formProducto}
              onChange={(e) => setFormProducto(e.target.value)}
            >
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} — {formatPeso(p.precio)}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Fecha de entrega</label>
            <input
              type="date"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={formFecha}
              onChange={(e) => setFormFecha(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Abono ($)</label>
            <input
              type="number"
              min={0}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={formAbonado}
              onChange={(e) => setFormAbonado(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2 justify-end">
            <label className="text-xs font-medium text-gray-500 invisible">btn</label>
            <button
              type="submit"
              disabled={formGuardando}
              className="bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg px-6 py-2 text-sm transition-colors disabled:opacity-50"
            >
              {formGuardando ? 'Guardando...' : 'Guardar Pedido'}
            </button>
          </div>
        </form>
      </section>

      {/* Filtros */}
      <section className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[150px] focus:outline-none focus:ring-2 focus:ring-pink-300"
            placeholder="🔍 Buscar persona..."
            value={buscarPersona}
            onChange={(e) => setBuscarPersona(e.target.value)}
          />
          <div className="flex items-center gap-1">
            <input
              type="date"
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
            />
            {filtroFecha && (
              <button
                onClick={() => setFiltroFecha('')}
                className="text-gray-400 hover:text-gray-600 px-1.5 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-sm leading-none"
                title="Limpiar fecha"
              >
                ✕
              </button>
            )}
          </div>
          <select
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
            value={filtroProducto}
            onChange={(e) => setFiltroProducto(e.target.value)}
          >
            <option value="todos">Todos los productos</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
          <div className="flex gap-1">
            {(['todos', 'pagado', 'parcial', 'sin_pagar'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFiltroEstado(f)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  filtroEstado === f ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f === 'todos' ? 'Todos' : f === 'pagado' ? 'Pagados' : f === 'parcial' ? 'Parciales' : 'Sin pagar'}
              </button>
            ))}
          </div>
          {hayFiltros && (
            <button
              onClick={() => { setFiltroEstado('todos'); setFiltroProducto('todos'); setFiltroFecha(''); setBuscarPersona(''); }}
              className="text-xs text-pink-500 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Lista de pedidos */}
      <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-100">
          {pedidosFiltrados.length === 0 && (
            <p className="text-center py-8 text-gray-400 text-sm">No hay pedidos</p>
          )}
          {pedidosFiltrados.map((p) => (
            <div key={p.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-800">{p.persona}</span>
                <EstadoBadge estado={p.estadoPago} />
              </div>
              <div className="text-xs text-gray-500">
                {getProd(p.producto)?.nombre ?? p.producto} · {p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}
              </div>
              <div className="flex gap-3 text-sm">
                <span className="text-gray-600">Total: <b>{formatPeso(p.total)}</b></span>
                <span className="text-green-600">Abono: <b>{formatPeso(p.abonado)}</b></span>
                {p.falta > 0 && <span className="text-red-500">Falta: <b>{formatPeso(p.falta)}</b></span>}
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => onEdit(p)} className="flex-1 bg-blue-50 text-blue-700 rounded-lg py-2 text-base">✏️</button>
                <button onClick={() => onEliminar(p.id)} className="flex-1 bg-red-50 text-red-600 rounded-lg py-2 text-base">🗑️</button>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Persona</th>
                <th className="px-4 py-3 text-left">Producto</th>
                <th className="px-4 py-3 text-left">Fecha entrega</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Abonado</th>
                <th className="px-4 py-3 text-right">Falta</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pedidosFiltrados.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No hay pedidos</td></tr>
              )}
              {pedidosFiltrados.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.persona}</td>
                  <td className="px-4 py-3 text-gray-600">{getProd(p.producto)?.nombre ?? p.producto}</td>
                  <td className="px-4 py-3 text-gray-600">{p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatPeso(p.total)}</td>
                  <td className="px-4 py-3 text-right text-green-600">{formatPeso(p.abonado)}</td>
                  <td className="px-4 py-3 text-right text-red-500 font-semibold">
                    {p.falta > 0 ? formatPeso(p.falta) : <span className="text-green-500">✓</span>}
                  </td>
                  <td className="px-4 py-3 text-center"><EstadoBadge estado={p.estadoPago} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-center">
                      <button onClick={() => onEdit(p)} className="bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg p-1.5 text-xs transition-colors">✏️</button>
                      <button onClick={() => onEliminar(p.id)} className="bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1.5 text-xs transition-colors">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pedidos por día */}
      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">📅 Pedidos por Fecha de Entrega</h2>
        {Object.keys(pedidosPorDia).length === 0 ? (
          <p className="text-gray-400 text-sm">Sin datos</p>
        ) : (
          <div className="space-y-2">
            {Object.entries(pedidosPorDia)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([fecha, count]) => {
                const totalDia = pedidos.filter((p) => p.fechaEntrega === fecha).reduce((s, p) => s + p.total, 0);
                return (
                  <div key={fecha} className="flex items-center gap-4 text-sm">
                    <span className="font-medium text-gray-700 w-32">
                      {format(parseISO(fecha), "d 'de' MMMM", { locale: es })}
                    </span>
                    <span className="text-gray-500">{count} pedido{count !== 1 ? 's' : ''}</span>
                    <span className="text-pink-600 font-semibold ml-auto">{formatPeso(totalDia)}</span>
                  </div>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}
