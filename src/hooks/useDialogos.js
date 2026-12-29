import { useCallback, useState } from 'react';
import { CONFIRMACION_CERRADA } from '../components/modals/ModalConfirm';

const RECHAZO_CERRADO = { isOpen: false, pedidoId: null, motivo: '' };

/** Confirmación, rechazo y foto ampliada. `cerrarAbierto` sirve para el botón "atrás". */
export function useDialogos() {
  const [confirmacion, setConfirmacion] = useState(CONFIRMACION_CERRADA);
  const [rechazo, setRechazo] = useState(RECHAZO_CERRADO);
  const [foto, setFoto] = useState(null);

  const pedirConfirmacion = useCallback((opciones) => setConfirmacion({ ...CONFIRMACION_CERRADA, ...opciones, isOpen: true }), []);
  const abrirRechazo = useCallback((pedidoId) => setRechazo({ isOpen: true, pedidoId, motivo: '' }), []);
  const cerrarRechazo = useCallback(() => setRechazo(RECHAZO_CERRADO), []);

  const cerrarAbierto = () => {
    if (foto) setFoto(null);
    else if (confirmacion.isOpen) setConfirmacion(CONFIRMACION_CERRADA);
    else if (rechazo.isOpen) cerrarRechazo();
    else return false;
    return true;
  };

  return {
    confirmacion, setConfirmacion, pedirConfirmacion,
    rechazo, setRechazo, abrirRechazo, cerrarRechazo,
    foto, setFoto, cerrarAbierto,
    hayAbierto: Boolean(foto) || confirmacion.isOpen || rechazo.isOpen
  };
}
