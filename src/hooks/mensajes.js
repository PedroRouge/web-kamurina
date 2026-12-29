/** Mensaje legible para la usuaria a partir de un error de Firebase o de validación. */
export const mensajeDeError = (error, contexto) => {
  if (error?.code === 'permission-denied') return `${contexto}: sin permiso. Volvé a iniciar sesión.`;
  if (error?.code === 'resource-exhausted') return `${contexto}: se alcanzó el límite gratuito de hoy.`;
  if (error?.code === 'not-found') return `${contexto}: ese registro ya no existe.`;
  if (error?.code) return `${contexto}. Probá de nuevo.`;
  return error?.message ? `${contexto}: ${error.message}` : contexto;
};

/**
 * Corre una escritura y avisa el resultado.
 * @returns {Promise<boolean>} true si quedó guardada o pendiente de sincronizar
 */
export const guardarConAviso = async (mostrarToast, operacion, exito, fallo) => {
  try {
    const resultado = await operacion();
    mostrarToast(resultado === 'pendiente' ? `${exito}. Se sincroniza cuando vuelva la conexión.` : exito, 'exito');
    return true;
  } catch (error) {
    console.error(fallo, error);
    mostrarToast(mensajeDeError(error, fallo), 'error');
    return false;
  }
};
