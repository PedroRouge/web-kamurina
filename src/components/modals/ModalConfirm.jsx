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
      <p className="text-stone-300 text-sm mb-6 break-words">{modalConfirm.text}</p>

      {modalConfirm.buttons ? (
        <div className="flex flex-col gap-3">
          {modalConfirm.buttons.map((btn) => (
            <button key={btn.text} onClick={() => elegir(btn.action)} className={`w-full py-3 px-4 rounded-xl font-bold ${btn.style}`}>
              {btn.text}
            </button>
          ))}
          <button data-foco onClick={cerrar} className="w-full text-stone-400 hover:text-white text-sm py-2">Cancelar</button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button data-foco onClick={cerrar} className="flex-1 bg-stone-800 text-white py-3 rounded-xl font-bold hover:bg-stone-700">
            Cancelar
          </button>
          <button
            onClick={() => elegir(modalConfirm.action)}
            className="flex-1 bg-red-950/50 text-tiza py-3 rounded-xl font-bold border border-red-900/60 hover:bg-red-900/40"
          >
            {modalConfirm.confirmText || 'Eliminar'}
          </button>
        </div>
      )}
    </Dialogo>
  );
}
