import Dialogo from './Dialogo';
import { formatearMoneda } from '../../domain/numeros';

export default function ModalRechazo({ modalRechazo, setModalRechazo, confirmarRechazoAdmin, cobrado = 0 }) {
  if (!modalRechazo.isOpen) return null;
  const cerrar = () => setModalRechazo({ isOpen: false, pedidoId: null, motivo: '' });

  return (
    <Dialogo titulo="Motivo de rechazo" alCerrar={cerrar} z="z-[120]">
      {cobrado > 0 && (
        <p role="alert" className="text-sm text-oxido mb-3">
          Este pedido tiene {formatearMoneda(cobrado)} cobrados. Quedan registrados como cobrados; si los devolvés, eliminá el pago desde el pedido.
        </p>
      )}
      <label className="block text-xs text-tinta-suave mb-5">
        Queda guardado en el historial del pedido
        <textarea
          data-foco
          rows="3"
          value={modalRechazo.motivo}
          onChange={(e) => setModalRechazo((prev) => ({ ...prev, motivo: e.target.value }))}
          placeholder="Ej: taller completo en esa fecha, tela sin stock"
          className="w-full mt-2 bg-papel p-3 rounded-xl border border-linea-fuerte text-tinta resize-none"
        />
      </label>
      <div className="flex gap-3">
        <button onClick={cerrar} className="flex-1 bg-rosa-claro text-tinta py-3 rounded-full font-bold text-sm hover:bg-rosa-medio">Cancelar</button>
        <button onClick={confirmarRechazoAdmin} className="flex-1 bg-peligro-claro text-peligro border border-peligro/50 py-3 rounded-full font-bold text-sm hover:bg-peligro/15">
          Confirmar rechazo
        </button>
      </div>
    </Dialogo>
  );
}
