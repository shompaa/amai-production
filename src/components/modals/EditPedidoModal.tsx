import React from 'react';
import type { Pedido, ProductoCatalogo } from '../../types';
import { formatPeso } from '../../lib/utils';

interface Props {
  pedido: Pedido;
  productos: ProductoCatalogo[];
  getProd: (id: string) => ProductoCatalogo | undefined;
  onChange: (updated: Pedido) => void;
  onGuardar: (e: React.FormEvent) => void;
  onCerrar: () => void;
}

export default function EditPedidoModal({ pedido, productos, getProd, onChange, onGuardar, onCerrar }: Props) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Editar Pedido</h3>
        <form onSubmit={onGuardar} className="space-y-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Persona</label>
            <input
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={pedido.persona}
              onChange={(e) => onChange({ ...pedido, persona: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Producto</label>
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={pedido.producto}
              onChange={(e) => {
                const prod = getProd(e.target.value);
                onChange({ ...pedido, producto: e.target.value, total: prod?.precio ?? pedido.total });
              }}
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
              value={pedido.fechaEntrega}
              onChange={(e) => onChange({ ...pedido, fechaEntrega: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Abono ($)</label>
            <input
              type="number"
              min={0}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={pedido.abonado}
              onFocus={(e) => e.target.select()}
              onChange={(e) => onChange({ ...pedido, abonado: Number(e.target.value) })}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg py-2 text-sm transition-colors">Guardar</button>
            <button type="button" onClick={onCerrar} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg py-2 text-sm transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
