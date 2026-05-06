import React from 'react';
import type { ProductoCatalogo } from '../../types';

interface Props {
  prod: ProductoCatalogo;
  onChange: (updated: ProductoCatalogo) => void;
  onGuardar: (e: React.FormEvent) => void;
  onCerrar: () => void;
}

export default function EditProductoModal({ prod, onChange, onGuardar, onCerrar }: Props) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Editar Producto</h3>
        <form onSubmit={onGuardar} className="space-y-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Nombre</label>
            <input
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={prod.nombre}
              onChange={(e) => onChange({ ...prod, nombre: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Precio ($)</label>
            <input
              type="number"
              min={1}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={prod.precio}
              onFocus={(e) => e.target.select()}
              onChange={(e) => onChange({ ...prod, precio: Number(e.target.value) })}
              required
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
