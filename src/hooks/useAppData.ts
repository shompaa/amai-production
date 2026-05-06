import { useState, useEffect } from 'react';
import type { Pedido, Gasto, EstadoPago, ProductoCatalogo, Tab, FiltroEstado } from '../types';
import {
  getPedidos, addPedido, updatePedido, deletePedido,
  getGastos, addGasto, deleteGasto,
  getProductos, addProducto, updateProducto, deleteProducto, seedProductos,
} from '../lib/firestore';
import { todayISO } from '../lib/utils';
import React from 'react';

export function useAppData() {
  const [tab, setTab] = useState<Tab>('pedidos');
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [productos, setProductos] = useState<ProductoCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos');
  const [filtroProducto, setFiltroProducto] = useState<string>('todos');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [buscarPersona, setBuscarPersona] = useState('');

  // Form nuevo pedido
  const [formPersona, setFormPersona] = useState('');
  const [formProducto, setFormProducto] = useState<string>('');
  const [formFecha, setFormFecha] = useState(todayISO());
  const [formAbonado, setFormAbonado] = useState<number | ''>('');
  const [formGuardando, setFormGuardando] = useState(false);

  // Form gasto
  const [gastoDesc, setGastoDesc] = useState('');
  const [gastoMonto, setGastoMonto] = useState<number | ''>('');
  const [gastoFecha, setGastoFecha] = useState(todayISO());
  const [gastoGuardando, setGastoGuardando] = useState(false);

  // Form producto
  const [prodNombre, setProdNombre] = useState('');
  const [prodPrecio, setProdPrecio] = useState<number | ''>('');
  const [prodGuardando, setProdGuardando] = useState(false);

  // Modales
  const [editPedido, setEditPedido] = useState<Pedido | null>(null);
  const [editProd, setEditProd] = useState<ProductoCatalogo | null>(null);

  useEffect(() => {
    Promise.all([getPedidos(), getGastos(), getProductos()]).then(async ([p, g, prods]) => {
      let lista = prods;
      if (lista.length === 0) lista = await seedProductos();
      setProductos(lista);
      setFormProducto(lista[0]?.id ?? '');
      setPedidos(p);
      setGastos(g);
      setLoading(false);
    });
  }, []);

  function getProd(id: string): ProductoCatalogo | undefined {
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
      persona: formPersona.trim(), producto: formProducto, fechaEntrega: formFecha,
      total: precio, abonado, falta, estadoPago, armado: false, entregado: false,
      createdAt: new Date().toISOString(),
    };
    const id = await addPedido(nuevo);
    setPedidos((prev) => [{ ...nuevo, id }, ...prev]);
    setFormPersona('');
    setFormProducto(productos[0]?.id ?? '');
    setFormFecha(todayISO());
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
      descripcion: gastoDesc.trim(), monto: Number(gastoMonto),
      fecha: gastoFecha, createdAt: new Date().toISOString(),
    };
    const id = await addGasto(nuevo);
    setGastos((prev) => [{ ...nuevo, id }, ...prev]);
    setGastoDesc('');
    setGastoMonto('');
    setGastoFecha(todayISO());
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

  // Derivados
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

  return {
    // navegación
    tab, setTab,
    // data
    pedidos, gastos, productos,
    loading,
    // filtros
    filtroEstado, setFiltroEstado,
    filtroProducto, setFiltroProducto,
    filtroFecha, setFiltroFecha,
    buscarPersona, setBuscarPersona,
    // form pedido
    formPersona, setFormPersona,
    formProducto, setFormProducto,
    formFecha, setFormFecha,
    formAbonado, setFormAbonado,
    formGuardando,
    // form gasto
    gastoDesc, setGastoDesc,
    gastoMonto, setGastoMonto,
    gastoFecha, setGastoFecha,
    gastoGuardando,
    // form producto
    prodNombre, setProdNombre,
    prodPrecio, setProdPrecio,
    prodGuardando,
    // modales
    editPedido, setEditPedido,
    editProd, setEditProd,
    // helpers
    getProd,
    // handlers
    handleGuardarPedido,
    handleEliminarPedido,
    handleToggle,
    handleGuardarEdit,
    handleGuardarGasto,
    handleEliminarGasto,
    handleGuardarProducto,
    handleActualizarProducto,
    handleEliminarProducto,
    // derivados
    totalCobrado, porCobrar, pendientesPago,
    totalGastos, totalVentas, rentabilidad,
    pedidosPorDia, pedidosFiltrados,
  };
}
