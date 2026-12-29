import { useCallback, useEffect, useState } from 'react';
import { suscribir } from '../services/repos';

const INICIAL = { datos: [], cargando: true, error: null, hayPendientes: false };

/** Suscripción en vivo. `reintentar` vuelve a suscribir tras un error. */
export function useColeccion(nombre) {
  const [estado, setEstado] = useState(INICIAL);
  const [intento, setIntento] = useState(0);

  useEffect(() => suscribir(
    nombre,
    (datos, { hayPendientes, desdeCache }) => setEstado({
      datos,
      // Caché vacía sin respuesta del servidor todavía no es "no hay nada".
      cargando: desdeCache && datos.length === 0 && navigator.onLine,
      error: null,
      hayPendientes
    }),
    (error) => {
      console.error(`Error leyendo ${nombre}:`, error);
      setEstado((previo) => ({ ...previo, cargando: false, error }));
    }
  ), [nombre, intento]);

  const reintentar = useCallback(() => {
    setEstado((previo) => ({ ...previo, cargando: previo.datos.length === 0, error: null }));
    setIntento((n) => n + 1);
  }, []);

  return { ...estado, reintentar };
}
