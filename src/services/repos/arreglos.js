import { actualizar, borrar, crear } from './base';

export { agregarPago, quitarPago } from './pagos';

export const crearArreglo = (arreglo) => crear('arreglos', arreglo);
export const actualizarArreglo = (id, cambios) => {
  if ('pagos' in cambios) throw new Error('Los pagos se modifican con agregarPago/quitarPago');
  return actualizar('arreglos', id, cambios);
};
export const borrarArreglo = (id) => borrar('arreglos', id);
