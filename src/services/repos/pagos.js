import { arrayRemove, arrayUnion, updateDoc } from 'firebase/firestore';
import { escribir } from '../escritura';
import { referencia } from './base';

const validar = (coleccion, pago) => {
  if (coleccion !== 'pedidos' && coleccion !== 'arreglos') throw new Error('Colección sin pagos');
  if (!pago?.id || !Number.isFinite(pago.monto) || pago.monto <= 0) throw new Error('Pago inválido');
};

/** arrayUnion: no pisa pagos de otro dispositivo, y repetir el MISMO objeto no lo duplica. */
export const agregarPago = (coleccion, id, pago, pagadoNuevo) => {
  validar(coleccion, pago);
  return escribir(updateDoc(referencia(coleccion, id), {
    pagos: arrayUnion(pago),
    pagado: Boolean(pagadoNuevo)
  }));
};

/** `pago` debe ser el objeto tal como se leyó (arrayRemove compara el contenido). */
export const quitarPago = (coleccion, id, pago, pagadoNuevo) => {
  if (coleccion !== 'pedidos' && coleccion !== 'arreglos') throw new Error('Colección sin pagos');
  return escribir(updateDoc(referencia(coleccion, id), {
    pagos: arrayRemove(pago),
    pagado: Boolean(pagadoNuevo)
  }));
};
