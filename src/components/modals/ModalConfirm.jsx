import Dialogo from './Dialogo';

export const CONFIRMACION_CERRADA = { isOpen: false, text: '', action: null, buttons: null };

export default function ModalConfirm({ modalConfirm, setModalConfirm }) {
  if (!modalConfirm.isOpen) return null;
  const cerrar = () => setModalConfirm(CONFIRMACION_CERRADA);
  // Se cierra antes de ejecutar: la acción puede abrir otra confirmación.
  const elegir = (accion) => {
    cerrar();
    accion?.();
  };

  return (
    <Dialogo titulo={modalConfirm.title || 'Confirmar'} alCerrar={cerrar}>
      <p className="text-tinta text-sm mb-6 break-words">{modalConfirm.text}</p>

      {modalConfirm.buttons ? (
        <div className="flex flex-col gap-3">
          {modalConfirm.buttons.map((btn) => (
            <button key={btn.text} onClick={() => elegir(btn.action)} className={`w-full py-3 px-4 rounded-xl font-bold ${btn.style}`}>
              {btn.text}
            </button>
          ))}
          <button data-foco onClick={cerrar} className="w-full text-tinta-suave hover:text-tinta text-sm py-2">Cancelar</button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button data-foco onClick={cerrar} className="flex-1 bg-rosa-claro text-tinta py-3 rounded-full font-bold hover:bg-rosa-medio">
            Cancelar
          </button>
          <button
            onClick={() => elegir(modalConfirm.action)}
            className="flex-1 bg-peligro-claro text-peligro py-3 rounded-full font-bold border border-peligro/50 hover:bg-peligro/15"
          >
            {modalConfirm.confirmText || 'Eliminar'}
          </button>
        </div>
      )}
    </Dialogo>
  );
}
