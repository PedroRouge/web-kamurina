import Dialogo from './Dialogo';
import { formatearMoneda } from '../../domain/numeros';

export default function ModalRechazo({ modalRechazo, setModalRechazo, confirmarRechazoAdmin, cobrado = 0 }) {
  if (!modalRechazo.isOpen) return null;
  const cerrar = () => setModalRechazo({ isOpen: false, pedidoId: null, motivo: '' });

  return (
    <Dialogo titulo="Motivo de rechazo" alCerrar={cerrar} z="z-[120]">
      {cobrado > 0 && (
        <p role="alert" className="text-sm text-cinta mb-3">
          Este pedido tiene {formatearMoneda(cobrado)} cobrados. Quedan registrados como cobrados; si los devolvés, eliminá el pago desde el pedido.
        </p>
      )}
      <label className="block text-xs text-stone-400 mb-5">
        Queda guardado en el historial del pedido
        <textarea
          data-foco
          rows="3"
          value={modalRechazo.motivo}
          onChange={(e) => setModalRechazo((prev) => ({ ...prev, motivo: e.target.value }))}
          placeholder="Ej: taller completo en esa fecha, tela sin stock"
          className="w-full mt-2 bg-stone-950 p-3 rounded-xl border border-stone-700 text-white resize-none"
        />
      </label>
      <div className="flex gap-3">
        <button onClick={cerrar} className="flex-1 bg-stone-800 text-white py-3 rounded-xl font-bold text-sm hover:bg-stone-700">Cancelar</button>
        <button onClick={confirmarRechazoAdmin} className="flex-1 bg-red-950/60 text-tiza border border-red-900/60 py-3 rounded-xl font-bold text-sm hover:bg-red-900/40">
          Confirmar rechazo
        </button>
      </div>
    </Dialogo>
  );
}
