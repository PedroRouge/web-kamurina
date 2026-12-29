import { useEffect, useLayoutEffect, useRef } from 'react';

const ENFOCABLES = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';
const abiertos = [];

/**
 * Comportamiento de modal: foco adentro y atrapado, Escape cierra el de arriba,
 * fondo sin scroll y el foco vuelve a donde estaba.
 */
export function useModal(abierto, alCerrar) {
  const ref = useRef(null);
  const cerrar = useRef(alCerrar);
  useLayoutEffect(() => { cerrar.current = alCerrar; });

  useEffect(() => {
    const caja = ref.current;
    if (!abierto || !caja) return undefined;
    const previo = document.activeElement;
    abiertos.push(caja);
    const enfocables = () => [...caja.querySelectorAll(ENFOCABLES)];
    if (!caja.contains(document.activeElement)) (caja.querySelector('[data-foco]') || enfocables()[0])?.focus();

    const alTeclear = (e) => {
      if (abiertos.at(-1) !== caja) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        cerrar.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const lista = enfocables();
      const primero = lista[0];
      const ultimo = lista.at(-1);
      const fuera = !caja.contains(document.activeElement);
      if (e.shiftKey && (fuera || document.activeElement === primero)) { e.preventDefault(); ultimo?.focus(); }
      else if (!e.shiftKey && (fuera || document.activeElement === ultimo)) { e.preventDefault(); primero?.focus(); }
    };

    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', alTeclear);
    return () => {
      document.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = overflow;
      abiertos.splice(abiertos.indexOf(caja), 1);
      if (previo?.isConnected) previo.focus();
    };
  }, [abierto]);

  return ref;
}
