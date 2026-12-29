import { useCallback, useRef } from 'react';

const VISTAS_CON_FORMULARIO = ['nuevo-cliente', 'editar-cliente'];

/** Frena la salida de la ficha de clienta si hay datos sin guardar. */
export function useFormularioSucio(pedirConfirmacion) {
  const sucio = useRef(false);
  const formRef = useRef(null);
  const marcarSucio = useCallback(() => { sucio.current = true; }, []);
  const marcarGuardado = useCallback(() => { sucio.current = false; }, []);

  /** @returns {boolean} true si frenó la salida y mostró la pregunta */
  const frenar = useCallback((vistaActual, salir) => {
    if (!sucio.current || !VISTAS_CON_FORMULARIO.includes(vistaActual)) {
      sucio.current = false;
      return false;
    }
    pedirConfirmacion({
      text: 'Tenés información sin guardar. ¿Qué querés hacer?',
      buttons: [
        { text: 'Salir sin guardar', action: () => { sucio.current = false; salir(); }, style: 'bg-red-950/40 text-red-400 border border-red-900/50 hover:bg-red-900/40' },
        { text: 'Guardar ahora', action: () => formRef.current?.requestSubmit(), style: 'bg-stone-100 text-stone-950 hover:bg-stone-200' }
      ]
    });
    return true;
  }, [pedirConfirmacion]);

  return { formRef, marcarSucio, marcarGuardado, frenar };
}
