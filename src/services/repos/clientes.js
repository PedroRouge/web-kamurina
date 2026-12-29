import { deleteField, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { escribir } from '../escritura';
import { actualizar, crear, referencia } from './base';

// No existe borrar clientas: se archivan.

export const crearCliente = (cliente) => crear('clientes', cliente);

export const actualizarCliente = (id, cambios) => actualizar('clientes', id, cambios);

export const archivarCliente = (id) =>
  escribir(updateDoc(referencia('clientes', id), { archivado: true, archivadoEn: Date.now() }));

export const restaurarCliente = (id) =>
  escribir(updateDoc(referencia('clientes', id), { archivado: false, archivadoEn: deleteField() }));

/** @param {string[]} idsPedidos solo pedidos vinculados por id (nunca por parecido de nombre) */
export const renombrarCliente = (cliente, nombre, idsPedidos = []) => {
  const nuevo = String(nombre || '').trim();
  if (!nuevo) throw new Error('El nombre no puede quedar vacío');
  if (idsPedidos.length > 499) throw new Error('Demasiados pedidos para renombrar de una vez');
  const lote = writeBatch(db);
  lote.update(referencia('clientes', cliente.id), { nombre: nuevo });
  idsPedidos.forEach((id) => lote.update(referencia('pedidos', id), { cliente: nuevo }));
  return escribir(lote.commit());
};

export const vincularPedido = (pedidoId, clienteId) => {
  if (!clienteId) throw new Error('Falta la clienta');
  return escribir(updateDoc(referencia('pedidos', pedidoId), { clienteId }));
};
