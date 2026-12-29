import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { guardarNavegacion, leerNavegacion } from './navegacionEstado';

/**
 * Pantalla actual sincronizada con el historial y sessionStorage.
 * @param {object} opciones
 * @param {(destino:{vista:string,params:object}) => boolean} opciones.alNavegar true para frenar la salida
 * @param {(destino:{vista:string,params:object}) => boolean} opciones.alRetroceder true para frenar el botón "atrás"
 * @param {boolean} opciones.capaAbierta hay un menú o diálogo abierto
 * @param {() => boolean} opciones.cerrarCapa cierra el de arriba; false si no había ninguno
 */
export function useNavegacion({ alNavegar, alRetroceder, capaAbierta, cerrarCapa } = {}) {
  const [estado, setEstado] = useState(leerNavegacion);
  const actual = useRef(estado);
  const guardas = useRef({ alNavegar, alRetroceder, cerrarCapa });
  // Entrada extra del historial que "atrás" consume al cerrar un menú o diálogo.
  const hayCapa = useRef(Boolean(window.history.state?.capa));
  useLayoutEffect(() => {
    actual.current = estado;
    guardas.current = { alNavegar, alRetroceder, cerrarCapa };
    // Se agrega al abrir (con el gesto de la usuaria): así funciona también en la pantalla inicial.
    if (capaAbierta && !hayCapa.current) {
      const indice = (window.history.state?.indice || 0) + 1;
      window.history.pushState({ vista: estado.vista, params: estado.params, indice, capa: true }, '');
      hayCapa.current = true;
    }
  });

  useEffect(() => guardarNavegacion(estado), [estado]);

  useEffect(() => {
    const { vista, params } = actual.current;
    window.history.replaceState({ vista, params, indice: window.history.state?.indice || 0, capa: hayCapa.current }, '');

    const alVolver = (evento) => {
      if (hayCapa.current) {
        hayCapa.current = false;
        // Si ya se había cerrado con la pantalla, la entrada sobra: se sigue retrocediendo.
        if (!guardas.current.cerrarCapa?.()) window.history.back();
        return;
      }
      const destino = { vista: evento.state?.vista || 'dashboard', params: evento.state?.params || {} };
      if (guardas.current.alRetroceder?.(destino)) {
        const { vista: v, params: p } = actual.current;
        window.history.pushState({ vista: v, params: p, indice: (evento.state?.indice || 0) + 1 }, '');
        return;
      }
      setEstado((previo) => ({ ...previo, ...destino }));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);

  const ir = useCallback((vista, params = {}, { forzar = false } = {}) => {
    if (!forzar && guardas.current.alNavegar?.({ vista, params })) return;
    const indice = (window.history.state?.indice || 0) + 1;
    if (hayCapa.current) {
      window.history.replaceState({ vista, params, indice: indice - 1 }, '');
      hayCapa.current = false;
    } else {
      window.history.pushState({ vista, params, indice }, '');
    }
    setEstado((previo) => ({ ...previo, vista, params }));
    window.scrollTo(0, 0);
  }, []);

  const volver = useCallback(() => {
    if (window.history.state?.indice > 0) window.history.back();
    else ir('dashboard');
  }, [ir]);

  const setFiltro = useCallback((nombre, valor) => {
    setEstado((previo) => ({ ...previo, filtros: { ...previo.filtros, [nombre]: valor } }));
  }, []);

  return { ...estado, ir, volver, setFiltro };
}
