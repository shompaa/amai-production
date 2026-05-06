import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Pedido, Gasto, ProductoCatalogo } from '../types';

// ---- PEDIDOS ----
export async function getPedidos(): Promise<Pedido[]> {
  const q = query(collection(db, 'pedidos'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Pedido));
}

export async function addPedido(pedido: Omit<Pedido, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'pedidos'), pedido);
  return ref.id;
}

export async function updatePedido(id: string, data: Partial<Pedido>): Promise<void> {
  await updateDoc(doc(db, 'pedidos', id), data as Record<string, unknown>);
}

export async function deletePedido(id: string): Promise<void> {
  await deleteDoc(doc(db, 'pedidos', id));
}

// ---- GASTOS ----
export async function getGastos(): Promise<Gasto[]> {
  const q = query(collection(db, 'gastos'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Gasto));
}

export async function addGasto(gasto: Omit<Gasto, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'gastos'), gasto);
  return ref.id;
}

export async function deleteGasto(id: string): Promise<void> {
  await deleteDoc(doc(db, 'gastos', id));
}

// ---- PRODUCTOS CATÁLOGO ----
export async function getProductos(): Promise<ProductoCatalogo[]> {
  const q = query(collection(db, 'productos'), orderBy('nombre'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ProductoCatalogo));
}

export async function addProducto(producto: Omit<ProductoCatalogo, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'productos'), producto);
  return ref.id;
}

export async function updateProducto(id: string, data: Partial<Omit<ProductoCatalogo, 'id'>>): Promise<void> {
  await updateDoc(doc(db, 'productos', id), data as Record<string, unknown>);
}

export async function deleteProducto(id: string): Promise<void> {
  await deleteDoc(doc(db, 'productos', id));
}

export async function seedProductos(): Promise<ProductoCatalogo[]> {
  const iniciales = [
    { id: 'box_mixto', nombre: 'Box Mixto', precio: 7990 },
    { id: 'caja_dia_madre', nombre: 'Caja Día de la Madre', precio: 14990 },
  ];
  await Promise.all(
    iniciales.map(({ id, ...data }) => setDoc(doc(db, 'productos', id), data))
  );
  return iniciales;
}
