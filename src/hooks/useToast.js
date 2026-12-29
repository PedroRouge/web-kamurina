import { useCallback, useEffect, useRef, useState } from 'react';
import { suscribirErroresTardios } from '../services/escritura';
import { mensajeDeError } from './mensajes';

const DURACION_MS = 4500;

export function useToast() {
  const [mensaje, setMensaje] = useState(null);
  const temporizador = useRef();

  /** @param {'exito'|'error'|'aviso'} [tipo] */
  const mostrarToast = useCallback((texto, tipo = 'aviso') => {
    clearTimeout(temporizador.current);
    setMensaje({ texto, tipo });
    temporizador.current = setTimeout(() => setMensaje(null), DURACION_MS);
  }, []);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  // Escrituras dadas por pendientes que el servidor terminó rechazando.
  useEffect(() => suscribirErroresTardios((error) => {
    mostrarToast(mensajeDeError(error, 'Un cambio pendiente no se pudo guardar'), 'error');
  }), [mostrarToast]);

  return { mensaje, mostrarToast };
}
