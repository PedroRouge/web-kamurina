import { errorDeImporte } from './numeros';

/** Validación de telas y avíos. '' si se puede guardar. */
export const errorDeCatalogo = ({ nombre, precio }) =>
  (String(nombre || '').trim() ? errorDeImporte(precio) : 'El nombre es obligatorio.');
