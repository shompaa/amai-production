import React from 'react';
import { format, parseISO } from 'date-fns';
import type { Gasto } from '../../types';
import { formatPeso } from '../../lib/utils';
import StatCard from '../ui/StatCard';

interface Props {
  gastos: Gasto[];
  totalVentas: number;
  totalGastos: number;
  rentabilidad: number;
  gastoDesc: string;
  setGastoDesc: (v: string) => void;
  gastoMonto: number | '';
  setGastoMonto: (v: number | '') => void;
  gastoFecha: string;
  setGastoFecha: (v: string) => void;
  gastoGuardando: boolean;
  onGuardar: (e: React.FormEvent) => void;
  onEliminar: (id: string) => void;
}

export default function TabGastos({
  gastos, totalVentas, totalGastos, rentabilidad,
  gastoDesc, setGastoDesc, gastoMonto, setGastoMonto,
  gastoFecha, setGastoFecha, gastoGuardando, onGuardar, onEliminar,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total Ventas (potencial)" value={formatPeso(totalVentas)} color="border-blue-400" />
        <StatCard label="Total Gastos" value={formatPeso(totalGastos)} color="border-red-400" />
        <StatCard
          label="Rentabilidad"
          value={formatPeso(rentabilidad)}
          color={rentabilidad >= 0 ? 'border-green-400' : 'border-red-500'}
          highlight={rentabilidad >= 0 ? 'text-green-600' : 'text-red-600'}
        />
      </div>

      {/* Formulario */}
      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Registrar Gasto</h2>
        <form onSubmit={onGuardar} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs font-medium text-gray-500">Descripción</label>
            <input
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Ej: Harina, mantequilla..."
              value={gastoDesc}
              onChange={(e) => setGastoDesc(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Monto ($)</label>
            <input
              type="number"
              min={1}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={gastoMonto}
              onChange={(e) => setGastoMonto(e.target.value === '' ? '' : Number(e.target.value))}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Fecha</label>
            <input
              type="date"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              value={gastoFecha}
              onChange={(e) => setGastoFecha(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-4">
            <button
              type="submit"
              disabled={gastoGuardando}
              className="bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg px-6 py-2 text-sm transition-colors disabled:opacity-50 w-full md:w-auto"
            >
              {gastoGuardando ? 'Guardando...' : 'Registrar Gasto'}
            </button>
          </div>
        </form>
      </section>

      {/* Lista */}
      <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-100">
          {gastos.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">Sin gastos registrados</p>}
          {gastos.map((g) => (
            <div key={g.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-gray-800 truncate">{g.descripcion}</div>
                <div className="text-xs text-gray-400">{g.fecha ? format(parseISO(g.fecha), 'dd/MM/yyyy') : '-'}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-semibold text-red-500">{formatPeso(g.monto)}</span>
                <button onClick={() => onEliminar(g.id)} className="bg-red-50 text-red-600 rounded-lg p-1.5 text-xs">🗑️</button>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Descripción</th>
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              {gastos.length === 0 && (
                <tr><td colSpan={4} className="text-center py-8 text-gray-400">Sin gastos registrados</td></tr>
              )}
              {gastos.map((g) => (
                <tr key={g.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{g.descripcion}</td>
                  <td className="px-4 py-3 text-gray-500">{g.fecha ? format(parseISO(g.fecha), 'dd/MM/yyyy') : '-'}</td>
                  <td className="px-4 py-3 text-right font-medium text-red-500">{formatPeso(g.monto)}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => onEliminar(g.id)} className="bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1.5 text-xs transition-colors">🗑️</button>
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
