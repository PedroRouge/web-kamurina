import { arrayRemove, arrayUnion, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { escribir } from '../escritura';
import { actualizar, borrar, crear, referencia } from './base';

export { agregarPago, quitarPago } from './pagos';

export const crearPedido = (pedido) => crear('pedidos', pedido);

/** Pedido y, si hace falta, su clienta nueva, en una sola operación atómica. */
export const crearPedidoConCliente = (pedido, clienteNuevo) => {
  const lote = writeBatch(db);
  if (clienteNuevo) lote.set(referencia('clientes', clienteNuevo.id), clienteNuevo);
  lote.set(referencia('pedidos', pedido?.id), pedido);
  return escribir(lote.commit());
};

export const actualizarPedido = (id, cambios) => {
  if ('pagos' in cambios || 'fotos' in cambios) {
    throw new Error('pagos y fotos se modifican con agregarPago/quitarPago/agregarFoto/quitarFoto');
  }
  return actualizar('pedidos', id, cambios);
};

// Pedido legado con `foto` pero sin `fotos`: se conserva la anterior al armar la lista.
const fotoLegada = (pedido) => (!Array.isArray(pedido.fotos) && pedido.foto ? [pedido.foto] : []);

export const agregarFoto = (pedido, url) => {
  if (!url) throw new Error('Falta la URL de la foto');
  const cambios = { fotos: arrayUnion(...fotoLegada(pedido), url) };
  if (!pedido.foto) cambios.foto = url;
  return escribir(updateDoc(referencia('pedidos', pedido.id), cambios));
};

export const quitarFoto = (pedido, url) => {
  const actuales = Array.isArray(pedido.fotos) ? pedido.fotos : fotoLegada(pedido);
  const restantes = actuales.filter((f) => f !== url);
  const cambios = {
    // En un legado no hay lista que recortar: se escribe la restante.
    fotos: Array.isArray(pedido.fotos) ? arrayRemove(url) : restantes,
    foto: restantes[0] || ''
  };
  return escribir(updateDoc(referencia('pedidos', pedido.id), cambios));
};

export const borrarPedido = (id) => borrar('pedidos', id);
