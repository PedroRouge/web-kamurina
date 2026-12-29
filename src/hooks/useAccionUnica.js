import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/** Cerrojo síncrono: un segundo toque mientras `fn` corre no hace nada. */
export function useAccionUnica(fn) {
  const funcion = useRef(fn);
  const cerrojo = useRef(false);
  const [ocupado, setOcupado] = useState(false);
  useLayoutEffect(() => { funcion.current = fn; });

  const ejecutar = useCallback(async (...args) => {
    if (cerrojo.current) return undefined;
    cerrojo.current = true;
    setOcupado(true);
    try {
      return await funcion.current(...args);
    } finally {
      cerrojo.current = false;
      setOcupado(false);
    }
  }, []);

  return [ejecutar, ocupado];
}
