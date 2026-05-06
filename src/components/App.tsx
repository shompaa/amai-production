import React, { useEffect, useState } from 'react';
import type { Pedido, Gasto, EstadoPago, ProductoCatalogo } from '../types';
import {
  getPedidos, addPedido, updatePedido, deletePedido,
  getGastos, addGasto, deleteGasto,
  getProductos, addProducto, updateProducto, deleteProducto, seedProductos,
} from '../lib/firestore';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

type Tab = 'pedidos' | 'produccion' | 'gastos' | 'productos';
type FiltroEstado = 'todos' | 'pagado' | 'parcial' | 'sin_pagar';

function formatPeso(n: number) {
  return `$${n.toLocaleString('es-CL')}`;
}

function estadoBadge(estado: EstadoPago) {
  const map: Record<EstadoPago, string> = {
    pagado: 'bg-green-100 text-green-700',
    parcial: 'bg-yellow-100 text-yellow-700',
    sin_pagar: 'bg-red-100 text-red-700',
  };
  const label: Record<EstadoPago, string> = {
    pagado: 'Pagado',
    parcial: 'Parcial',
    sin_pagar: 'Sin pagar',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${map[estado]}`}>
      {label[estado]}
    </span>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('pedidos');
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [productos, setProductos] = useState<ProductoCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos');
  const [filtroProducto, setFiltroProducto] = useState<string>('todos');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [buscarPersona, setBuscarPersona] = useState('');

  const [formPersona, setFormPersona] = useState('');
  const [formProducto, setFormProducto] = useState<string>('');
  const today = new Date().toISOString().split('T')[0];
  const [formFecha, setFormFecha] = useState(today);
  const [formAbonado, setFormAbonado] = useState<number | ''>('');
  const [formGuardando, setFormGuardando] = useState(false);

  const [gastoDesc, setGastoDesc] = useState('');
  const [gastoMonto, setGastoMonto] = useState<number | ''>('');
  const [gastoFecha, setGastoFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [gastoGuardando, setGastoGuardando] = useState(false);

  const [editPedido, setEditPedido] = useState<Pedido | null>(null);

  const [prodNombre, setProdNombre] = useState('');
  const [prodPrecio, setProdPrecio] = useState<number | ''>('');
  const [prodGuardando, setProdGuardando] = useState(false);
  const [editProd, setEditProd] = useState<ProductoCatalogo | null>(null);

  useEffect(() => {
    Promise.all([getPedidos(), getGastos(), getProductos()]).then(async ([p, g, prods]) => {
      let lista = prods;
      if (lista.length === 0) {
        lista = await seedProductos();
      }
      setProductos(lista);
      setFormProducto(lista[0]?.id ?? '');
      setPedidos(p);
      setGastos(g);
      setLoading(false);
    });
  }, []);

  function getProd(id: string) {
    return productos.find((p) => p.id === id);
  }

  async function handleGuardarPedido(e: React.FormEvent) {
    e.preventDefault();
    if (!formPersona.trim() || !formFecha || !formProducto) return;
    setFormGuardando(true);
    const prod = getProd(formProducto);
    const precio = prod?.precio ?? 0;
    const abonado = Number(formAbonado) || 0;
    const falta = Math.max(0, precio - abonado);
    const estadoPago: EstadoPago =
      abonado >= precio ? 'pagado' : abonado > 0 ? 'parcial' : 'sin_pagar';
    const nuevo: Omit<Pedido, 'id'> = {
      persona: formPersona.trim(),
      producto: formProducto,
      fechaEntrega: formFecha,
      total: precio,
      abonado: abonado,
      falta,
      estadoPago,
      armado: false,
      entregado: false,
      createdAt: new Date().toISOString(),
    };
    const id = await addPedido(nuevo);
    setPedidos((prev) => [{ ...nuevo, id }, ...prev]);
    setFormPersona('');
    setFormProducto(productos[0]?.id ?? '');
    setFormFecha(new Date().toISOString().split('T')[0]);
    setFormAbonado('');
    setFormGuardando(false);
  }

  async function handleEliminarPedido(id: string) {
    if (!confirm('¿Eliminar este pedido?')) return;
    await deletePedido(id);
    setPedidos((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleToggle(id: string, field: 'armado' | 'entregado', value: boolean) {
    await updatePedido(id, { [field]: value });
    setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  }

  async function handleGuardarEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editPedido) return;
    const precio = editPedido.total;
    const falta = Math.max(0, precio - editPedido.abonado);
    const estadoPago: EstadoPago =
      editPedido.abonado >= precio ? 'pagado' : editPedido.abonado > 0 ? 'parcial' : 'sin_pagar';
    const updated = { ...editPedido, falta, estadoPago };
    await updatePedido(updated.id, updated);
    setPedidos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditPedido(null);
  }

  async function handleGuardarGasto(e: React.FormEvent) {
    e.preventDefault();
    if (!gastoDesc.trim() || !gastoFecha || !gastoMonto || Number(gastoMonto) <= 0) return;
    setGastoGuardando(true);
    const nuevo: Omit<Gasto, 'id'> = {
      descripcion: gastoDesc.trim(),
      monto: Number(gastoMonto),
      fecha: gastoFecha,
      createdAt: new Date().toISOString(),
    };
    const id = await addGasto(nuevo);
    setGastos((prev) => [{ ...nuevo, id }, ...prev]);
    setGastoDesc('');
    setGastoMonto('');
    setGastoFecha(new Date().toISOString().split('T')[0]);
    setGastoGuardando(false);
  }

  async function handleEliminarGasto(id: string) {
    if (!confirm('¿Eliminar este gasto?')) return;
    await deleteGasto(id);
    setGastos((prev) => prev.filter((g) => g.id !== id));
  }

  async function handleGuardarProducto(e: React.FormEvent) {
    e.preventDefault();
    if (!prodNombre.trim() || !prodPrecio || Number(prodPrecio) <= 0) return;
    setProdGuardando(true);
    const id = await addProducto({ nombre: prodNombre.trim(), precio: Number(prodPrecio) });
    setProductos((prev) => [...prev, { id, nombre: prodNombre.trim(), precio: Number(prodPrecio) }]);
    setProdNombre('');
    setProdPrecio('');
    setProdGuardando(false);
  }

  async function handleActualizarProducto(e: React.FormEvent) {
    e.preventDefault();
    if (!editProd) return;
    await updateProducto(editProd.id, { nombre: editProd.nombre, precio: editProd.precio });
    setProductos((prev) => prev.map((p) => (p.id === editProd.id ? editProd : p)));
    setEditProd(null);
  }

  async function handleEliminarProducto(id: string) {
    if (!confirm('¿Eliminar este producto? Los pedidos existentes perderán la referencia.')) return;
    await deleteProducto(id);
    setProductos((prev) => prev.filter((p) => p.id !== id));
  }

  const totalPedidos = pedidos.length;
  const totalCobrado = pedidos.reduce((s, p) => s + p.abonado, 0);
  const porCobrar = pedidos.reduce((s, p) => s + p.falta, 0);
  const pendientesPago = pedidos.filter((p) => p.estadoPago !== 'pagado').length;
  const totalGastos = gastos.reduce((s, g) => s + g.monto, 0);
  const totalVentas = pedidos.reduce((s, p) => s + p.total, 0);
  const rentabilidad = totalVentas - totalGastos;

  const pedidosPorDia: Record<string, number> = {};
  pedidos.forEach((p) => {
    pedidosPorDia[p.fechaEntrega] = (pedidosPorDia[p.fechaEntrega] || 0) + 1;
  });

  const pedidosFiltrados = pedidos.filter((p) => {
    if (filtroEstado !== 'todos' && p.estadoPago !== filtroEstado) return false;
    if (filtroProducto !== 'todos' && p.producto !== filtroProducto) return false;
    if (filtroFecha && p.fechaEntrega !== filtroFecha) return false;
    if (buscarPersona && !p.persona.toLowerCase().includes(buscarPersona.toLowerCase())) return false;
    return true;
  });

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500">
        Cargando...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <h1 className="text-lg font-bold text-gray-800 mb-2 md:text-2xl">🧁 Repostería</h1>
          <nav className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
            {(['pedidos', 'produccion', 'gastos', 'productos'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0 ${
                  tab === t ? 'bg-pink-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t === 'pedidos' ? '📋 Pedidos' : t === 'produccion' ? '🏭 Producción' : t === 'gastos' ? '💸 Gastos' : '🏷️ Productos'}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Pedidos" value={totalPedidos} color="border-blue-400" />
          <StatCard label="Cobrado" value={formatPeso(totalCobrado)} color="border-green-400" />
          <StatCard label="Por cobrar" value={formatPeso(porCobrar)} color="border-yellow-400" />
          <StatCard label="Sin pagar" value={pendientesPago} color="border-red-400" />
        </div>

        {tab === 'pedidos' && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Nuevo Pedido</h2>
              <form onSubmit={handleGuardarPedido} className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                      <option key={p.id} value={p.id}>
                        {p.nombre} — {formatPeso(p.precio)}
                      </option>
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

            <section className="bg-white rounded-2xl shadow-sm p-4">
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[150px] focus:outline-none focus:ring-2 focus:ring-pink-300"
                  placeholder="🔍 Buscar persona..."
                  value={buscarPersona}
                  onChange={(e) => setBuscarPersona(e.target.value)}
                />
                <input
                  type="date"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                  title="Filtrar por fecha de entrega"
                />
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
                {(filtroEstado !== 'todos' || filtroProducto !== 'todos' || filtroFecha || buscarPersona) && (
                  <button
                    onClick={() => { setFiltroEstado('todos'); setFiltroProducto('todos'); setFiltroFecha(''); setBuscarPersona(''); }}
                    className="text-xs text-pink-500 hover:underline"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* Mobile: tarjetas */}
              <div className="md:hidden divide-y divide-gray-100">
                {pedidosFiltrados.length === 0 && (
                  <p className="text-center py-8 text-gray-400 text-sm">No hay pedidos</p>
                )}
                {pedidosFiltrados.map((p) => (
                  <div key={p.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">{p.persona}</span>
                      {estadoBadge(p.estadoPago)}
                    </div>
                    <div className="text-xs text-gray-500">{getProd(p.producto)?.nombre ?? p.producto} · {p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}</div>
                    <div className="flex gap-3 text-sm">
                      <span className="text-gray-600">Total: <b>{formatPeso(p.total)}</b></span>
                      <span className="text-green-600">Abono: <b>{formatPeso(p.abonado)}</b></span>
                      {p.falta > 0 && <span className="text-red-500">Falta: <b>{formatPeso(p.falta)}</b></span>}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => setEditPedido(p)} className="flex-1 bg-blue-50 text-blue-700 rounded-lg py-2 text-base">✏️</button>
                      <button onClick={() => handleEliminarPedido(p.id)} className="flex-1 bg-red-50 text-red-600 rounded-lg py-2 text-base">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop: tabla */}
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
                        <td className="px-4 py-3 text-right text-red-500 font-semibold">{p.falta > 0 ? formatPeso(p.falta) : <span className="text-green-500">✓</span>}</td>
                        <td className="px-4 py-3 text-center">{estadoBadge(p.estadoPago)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-center">
                            <button onClick={() => setEditPedido(p)} className="bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg p-1.5 text-xs transition-colors">✏️</button>
                            <button onClick={() => handleEliminarPedido(p.id)} className="bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1.5 text-xs transition-colors">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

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
        )}

        {tab === 'produccion' && (
          <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-1">🏭 Estado de Producción</h2>
              <p className="text-sm text-gray-500">Marca cada pedido como armado y/o entregado.</p>
            </div>
            {/* Mobile: tarjetas */}
            <div className="md:hidden divide-y divide-gray-100">
              {pedidos.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No hay pedidos</p>}
              {pedidos.slice().sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega)).map((p) => (
                <div key={p.id} className="p-4">
                  <div className="font-semibold text-gray-800 mb-0.5">{p.persona}</div>
                  <div className="text-xs text-gray-500 mb-3">{getProd(p.producto)?.nombre ?? p.producto} · {p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}</div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={p.armado} onChange={(e) => handleToggle(p.id, 'armado', e.target.checked)} className="w-5 h-5 accent-pink-500" />
                      Armado
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={p.entregado} onChange={(e) => handleToggle(p.id, 'entregado', e.target.checked)} className="w-5 h-5 accent-pink-500" />
                      Entregado
                    </label>
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop: tabla */}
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
                  {pedidos.slice().sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega)).map((p) => (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{p.persona}</td>
                      <td className="px-4 py-3 text-gray-600">{getProd(p.producto)?.nombre ?? p.producto}</td>
                      <td className="px-4 py-3 text-gray-600">{p.fechaEntrega ? format(parseISO(p.fechaEntrega), 'dd/MM/yyyy') : '-'}</td>
                      <td className="px-4 py-3 text-center"><input type="checkbox" checked={p.armado} onChange={(e) => handleToggle(p.id, 'armado', e.target.checked)} className="w-5 h-5 accent-pink-500 cursor-pointer" /></td>
                      <td className="px-4 py-3 text-center"><input type="checkbox" checked={p.entregado} onChange={(e) => handleToggle(p.id, 'entregado', e.target.checked)} className="w-5 h-5 accent-pink-500 cursor-pointer" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {tab === 'gastos' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard label="Total Ventas (potencial)" value={formatPeso(totalVentas)} color="border-blue-400" />
              <StatCard label="Total Gastos" value={formatPeso(totalGastos)} color="border-red-400" />
              <StatCard label="Rentabilidad" value={formatPeso(rentabilidad)} color={rentabilidad >= 0 ? 'border-green-400' : 'border-red-500'} highlight={rentabilidad >= 0 ? 'text-green-600' : 'text-red-600'} />
            </div>

            <section className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Registrar Gasto</h2>
              <form onSubmit={handleGuardarGasto} className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                  <button type="submit" disabled={gastoGuardando} className="bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg px-6 py-2 text-sm transition-colors disabled:opacity-50 w-full md:w-auto">
                    {gastoGuardando ? 'Guardando...' : 'Registrar Gasto'}
                  </button>
                </div>
              </form>
            </section>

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
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-semibold text-red-500">{formatPeso(g.monto)}</span>
                      <button onClick={() => handleEliminarGasto(g.id)} className="bg-red-50 text-red-600 rounded-lg p-1.5 text-xs">🗑️</button>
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
                          <button onClick={() => handleEliminarGasto(g.id)} className="bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1.5 text-xs transition-colors">🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === 'productos' && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">+ Nuevo Producto</h2>
              <form onSubmit={handleGuardarProducto} className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  <button type="submit" disabled={prodGuardando} className="bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg px-6 py-2 text-sm transition-colors disabled:opacity-50">
                    {prodGuardando ? 'Guardando...' : 'Agregar Producto'}
                  </button>
                </div>
              </form>
            </section>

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
                      <button onClick={() => setEditProd(p)} className="bg-blue-50 text-blue-700 rounded-lg p-2.5 text-base">✏️</button>
                      <button onClick={() => handleEliminarProducto(p.id)} className="bg-red-50 text-red-600 rounded-lg p-2.5 text-base">🗑️</button>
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
                            <button onClick={() => setEditProd(p)} className="bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg p-1.5 text-xs transition-colors">✏️</button>
                            <button onClick={() => handleEliminarProducto(p.id)} className="bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1.5 text-xs transition-colors">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>

      {editPedido && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Editar Pedido</h3>
            <form onSubmit={handleGuardarEdit} className="space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Persona</label>
                <input
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={editPedido.persona}
                  onChange={(e) => setEditPedido({ ...editPedido, persona: e.target.value })}
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Producto</label>
                <select
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={editPedido.producto}
                  onChange={(e) => {
                    const prod = getProd(e.target.value);
                    setEditPedido({ ...editPedido, producto: e.target.value, total: prod?.precio ?? editPedido.total });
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
                  value={editPedido.fechaEntrega}
                  onChange={(e) => setEditPedido({ ...editPedido, fechaEntrega: e.target.value })}
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Abono ($)</label>
                <input
                  type="number"
                  min={0}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={editPedido.abonado}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setEditPedido({ ...editPedido, abonado: Number(e.target.value) })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg py-2 text-sm transition-colors">Guardar</button>
                <button type="button" onClick={() => setEditPedido(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg py-2 text-sm transition-colors">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editProd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Editar Producto</h3>
            <form onSubmit={handleActualizarProducto} className="space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Nombre</label>
                <input
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={editProd.nombre}
                  onChange={(e) => setEditProd({ ...editProd, nombre: e.target.value })}
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Precio ($)</label>
                <input
                  type="number"
                  min={1}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={editProd.precio}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setEditProd({ ...editProd, precio: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg py-2 text-sm transition-colors">Guardar</button>
                <button type="button" onClick={() => setEditProd(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg py-2 text-sm transition-colors">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  highlight,
}: {
  label: string;
  value: string | number;
  color: string;
  highlight?: string;
}) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm p-4 border-l-4 ${color}`}>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${highlight ?? 'text-gray-800'}`}>{value}</p>
    </div>
  );
}
