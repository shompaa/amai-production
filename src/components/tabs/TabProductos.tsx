import React from 'react';
import type { ProductoCatalogo } from '../../types';
import { formatPeso } from '../../lib/utils';

interface Props {
  productos: ProductoCatalogo[];
  prodNombre: string;
  setProdNombre: (v: string) => void;
  prodPrecio: number | '';
  setProdPrecio: (v: number | '') => void;
  prodGuardando: boolean;
  onGuardar: (e: React.FormEvent) => void;
  onEdit: (p: ProductoCatalogo) => void;
  onEliminar: (id: string) => void;
}

export default function TabProductos({
  productos, prodNombre, setProdNombre, prodPrecio, setProdPrecio,
  prodGuardando, onGuardar, onEdit, onEliminar,
}: Props) {
  return (
    <div className="space-y-6">
      {/* Formulario */}
      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Nuevo Producto</h2>
        <form onSubmit={onGuardar} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Nombre</label>
            <input
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Ej: Caja Sin Azúcar"
              value={prodNombre}
              onChange={(e) => setProdNombre(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Precio ($)</label>
            <input
              type="number"
              min={1}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={prodPrecio}
              onChange={(e) => setProdPrecio(e.target.value === '' ? '' : Number(e.target.value))}
              required
            />
          </div>
          <div className="flex flex-col gap-1 justify-end">
            <label className="text-xs font-medium text-gray-500 invisible">btn</label>
            <button
              type="submit"
              disabled={prodGuardando}
              className="bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg px-6 py-2 text-sm transition-colors disabled:opacity-50"
            >
              {prodGuardando ? 'Guardando...' : 'Agregar Producto'}
            </button>
          </div>
        </form>
      </section>

      {/* Lista */}
      <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-100">
          {productos.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">Sin productos</p>}
          {productos.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-gray-800">{p.nombre}</div>
                <div className="text-sm text-pink-600 font-semibold">{formatPeso(p.precio)}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => onEdit(p)} className="bg-blue-50 text-blue-700 rounded-lg p-2.5 text-base">✏️</button>
                <button onClick={() => onEliminar(p.id)} className="bg-red-50 text-red-600 rounded-lg p-2.5 text-base">🗑️</button>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.length === 0 && (
                <tr><td colSpan={3} className="text-center py-8 text-gray-400">Sin productos</td></tr>
              )}
              {productos.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.nombre}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{formatPeso(p.precio)}</td>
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
    </div>
  );
}
