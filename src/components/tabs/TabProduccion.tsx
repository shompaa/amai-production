import { format, parseISO } from 'date-fns';
import type { Pedido, ProductoCatalogo } from '../../types';
import { formatPeso } from '../../lib/utils';

interface Props {
  pedidos: Pedido[];
  productos: ProductoCatalogo[];
  getProd: (id: string) => ProductoCatalogo | undefined;
  onToggle: (id: string, field: 'armado' | 'entregado', value: boolean) => void;
}

export default function TabProduccion({ pedidos, getProd, onToggle }: Props) {
  const sorted = pedidos.slice().sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega));

  return (
    <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-700 mb-1">🏭 Estado de Producción</h2>
        <p className="text-sm text-gray-500">Marca cada pedido como armado y/o entregado.</p>
      </div>

      {/* Mobile */}
      <div className="md:hidden divide-y divide-gray-100">
        {pedidos.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No hay pedidos</p>}
        {sorted.map((p) => (
          <div key={p.id} className="p-4">
            <div className="font-semibold text-gray-800 mb-0.5">{p.persona}</div>
            <div className="text-xs text-gray-500 mb-3">
              {getProd(p.producto)?.nombre ?? p.producto} · {p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={p.armado} onChange={(e) => onToggle(p.id, 'armado', e.target.checked)} className="w-5 h-5 accent-pink-500" />
                Armado
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={p.entregado} onChange={(e) => onToggle(p.id, 'entregado', e.target.checked)} className="w-5 h-5 accent-pink-500" />
                Entregado
              </label>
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
              <th className="px-4 py-3 text-center">Armado</th>
              <th className="px-4 py-3 text-center">Entregado</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 && (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">No hay pedidos</td></tr>
            )}
            {sorted.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{p.persona}</td>
                <td className="px-4 py-3 text-gray-600">{getProd(p.producto)?.nombre ?? p.producto}</td>
                <td className="px-4 py-3 text-gray-600">{p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}</td>
                <td className="px-4 py-3 text-center">
                  <input type="checkbox" checked={p.armado} onChange={(e) => onToggle(p.id, 'armado', e.target.checked)} className="w-5 h-5 accent-pink-500 cursor-pointer" />
                </td>
                <td className="px-4 py-3 text-center">
                  <input type="checkbox" checked={p.entregado} onChange={(e) => onToggle(p.id, 'entregado', e.target.checked)} className="w-5 h-5 accent-pink-500 cursor-pointer" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
