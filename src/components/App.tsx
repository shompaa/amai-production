import { useAppData } from '../hooks/useAppData';
import StatCard from './ui/StatCard';
import TabPedidos from './tabs/TabPedidos';
import TabProduccion from './tabs/TabProduccion';
import TabGastos from './tabs/TabGastos';
import TabProductos from './tabs/TabProductos';
import EditPedidoModal from './modals/EditPedidoModal';
import EditProductoModal from './modals/EditProductoModal';
import { formatPeso } from '../lib/utils';
import type { Tab } from '../types';

const TABS: { id: Tab; label: string }[] = [
  { id: 'pedidos', label: '📋 Pedidos' },
  { id: 'produccion', label: '🏭 Producción' },
  { id: 'gastos', label: '💸 Gastos' },
  { id: 'productos', label: '🏷️ Productos' },
];

export default function App() {
  const d = useAppData();

  if (d.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">
        Cargando...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-pink-600 shrink-0">🧁 Amai</h1>
          <nav className="overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
            <div className="flex gap-1 min-w-max">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => d.setTab(t.id)}
                  className={`text-xs whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    d.tab === t.id
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Pedidos" value={d.pedidos.length} color="border-blue-400" />
          <StatCard label="Cobrado" value={formatPeso(d.totalCobrado)} color="border-green-400" />
          <StatCard label="Por cobrar" value={formatPeso(d.porCobrar)} color="border-yellow-400" />
          <StatCard label="Sin pagar" value={d.pendientesPago} color="border-red-400" />
        </div>

        {d.tab === 'pedidos' && (
          <TabPedidos
            pedidos={d.pedidos}
            pedidosFiltrados={d.pedidosFiltrados}
            pedidosPorDia={d.pedidosPorDia}
            productos={d.productos}
            filtroEstado={d.filtroEstado}
            setFiltroEstado={d.setFiltroEstado}
            filtroProducto={d.filtroProducto}
            setFiltroProducto={d.setFiltroProducto}
            filtroFecha={d.filtroFecha}
            setFiltroFecha={d.setFiltroFecha}
            buscarPersona={d.buscarPersona}
            setBuscarPersona={d.setBuscarPersona}
            formPersona={d.formPersona}
            setFormPersona={d.setFormPersona}
            formProducto={d.formProducto}
            setFormProducto={d.setFormProducto}
            formFecha={d.formFecha}
            setFormFecha={d.setFormFecha}
            formAbonado={d.formAbonado}
            setFormAbonado={d.setFormAbonado}
            formGuardando={d.formGuardando}
            getProd={d.getProd}
            onGuardar={d.handleGuardarPedido}
            onEliminar={d.handleEliminarPedido}
            onEdit={d.setEditPedido}
          />
        )}

        {d.tab === 'produccion' && (
          <TabProduccion
            pedidos={d.pedidos}
            productos={d.productos}
            getProd={d.getProd}
            onToggle={d.handleToggle}
          />
        )}

        {d.tab === 'gastos' && (
          <TabGastos
            gastos={d.gastos}
            totalVentas={d.totalVentas}
            totalGastos={d.totalGastos}
            rentabilidad={d.rentabilidad}
            gastoDesc={d.gastoDesc}
            setGastoDesc={d.setGastoDesc}
            gastoMonto={d.gastoMonto}
            setGastoMonto={d.setGastoMonto}
            gastoFecha={d.gastoFecha}
            setGastoFecha={d.setGastoFecha}
            gastoGuardando={d.gastoGuardando}
            onGuardar={d.handleGuardarGasto}
            onEliminar={d.handleEliminarGasto}
          />
        )}

        {d.tab === 'productos' && (
          <TabProductos
            productos={d.productos}
            prodNombre={d.prodNombre}
            setProdNombre={d.setProdNombre}
            prodPrecio={d.prodPrecio}
            setProdPrecio={d.setProdPrecio}
            prodGuardando={d.prodGuardando}
            onGuardar={d.handleGuardarProducto}
            onEdit={d.setEditProd}
            onEliminar={d.handleEliminarProducto}
          />
        )}
      </main>

      {d.editPedido && (
        <EditPedidoModal
          pedido={d.editPedido}
          productos={d.productos}
          getProd={d.getProd}
          onChange={d.setEditPedido}
          onGuardar={d.handleGuardarEdit}
          onCerrar={() => d.setEditPedido(null)}
        />
      )}

      {d.editProd && (
        <EditProductoModal
          prod={d.editProd}
          onChange={d.setEditProd}
          onGuardar={d.handleActualizarProducto}
          onCerrar={() => d.setEditProd(null)}
        />
      )}
    </div>
  );
}
