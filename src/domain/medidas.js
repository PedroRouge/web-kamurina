import { ALIASES_MEDIDAS, MEDIDAS_LISTA, obtenerMedida } from '../constants/medidas';

/**
 * Aplica los campos editados sin perder el resto. Un campo cambiado (o vaciado)
 * borra también sus nombres antiguos para que no reaparezcan.
 */
export const fusionarMedidas = (existentes = {}, formulario = {}) => {
  const resultado = { ...existentes };
  Object.entries(formulario).forEach(([nombre, valor]) => {
    const nuevo = String(valor ?? '').trim();
    if (nuevo === obtenerMedida(existentes, nombre)) return;
    (ALIASES_MEDIDAS[nombre] || []).forEach((alias) => delete resultado[alias]);
    resultado[nombre] = nuevo;
  });
  return resultado;
};

const nombreCanonico = (clave) =>
  Object.keys(ALIASES_MEDIDAS).find((nombre) => ALIASES_MEDIDAS[nombre].includes(clave)) || clave;

/** Medidas cargadas que no están en la lista estándar (ni como alias de una estándar). */
export const medidasExtra = (medidas = {}) => {
  const extra = new Map();
  Object.keys(medidas || {}).forEach((clave) => {
    const nombre = nombreCanonico(clave);
    if (MEDIDAS_LISTA.includes(nombre) || extra.has(nombre)) return;
    const valor = obtenerMedida(medidas, nombre);
    if (valor) extra.set(nombre, valor);
  });
  return [...extra];
};
