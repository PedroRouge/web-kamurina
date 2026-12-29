import CampoDinero from '../CampoDinero';
import { METODOS_PAGO } from '../../constants/estados';
import { formatearMoneda, parseNumero, valorDineroInicial } from '../../domain/numeros';
import { saldo, validarPago } from '../../domain/pagos';
import { motivoPago } from '../../hooks/acciones/usePagos';

export default function ModalPago({ pagos }) {
  const { modal, item, monto, setMonto, metodo, setMetodo, cerrar, registrar, ocupado } = pagos;
  if (!modal.abierto || !item) return null;

  const pendiente = saldo(item);
  const validacion = validarPago(item, parseNumero(monto, NaN));
  // Con el campo vacío no se muestra el error, pero el botón sigue deshabilitado.
  const motivo = !validacion.ok && (monto.trim() || validacion.motivo !== 'monto') ? motivoPago(validacion.motivo, item) : '';

  return (
    <div role="dialog" aria-modal="true" aria-label="Registrar pago" className="fixed inset-0 z-[130] flex items-center justify-center bg-black/90 p-4">
      <div className="bg-stone-900 border border-stone-800 p-6 md:p-8 rounded-3xl max-w-sm w-full shadow-2xl">
        <h3 className="text-xl font-bold mb-2 text-white">Registrar Pago / Adelanto</h3>
        <p className="text-stone-400 text-xs mb-4">Monto recibido de {item.cliente}:</p>

        {pendiente > 0 && (
          <div className="mb-4 bg-stone-950/70 p-3 rounded-xl border border-stone-800 text-xs flex justify-between items-center">
            <span className="text-stone-400">Saldo pendiente:</span>
            <button type="button" onClick={() => setMonto(valorDineroInicial(pendiente))} className="font-bold text-amber-400 underline">
              Pagar total ({formatearMoneda(pendiente)})
            </button>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); registrar(); }}>
          <div className="space-y-3 mb-6">
            <label className="block text-xs text-stone-500 pl-1">
              Monto ($)
              <CampoDinero
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej: 15.000"
                autoFocus
                className="w-full mt-1 bg-stone-950 p-3 rounded-xl border border-stone-800 text-sm text-white outline-none focus:border-stone-500"
              />
            </label>
            {motivo && <p role="alert" className="text-xs text-red-400">{motivo}</p>}
            <label className="block text-xs text-stone-500 pl-1">
              Método de pago / Nota
              <select value={metodo} onChange={(e) => setMetodo(e.target.value)} className="w-full mt-1 bg-stone-950 p-3 rounded-xl border border-stone-800 text-sm text-white outline-none focus:border-stone-500">
                {METODOS_PAGO.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={cerrar} className="flex-1 bg-stone-800 text-white py-3 rounded-xl font-bold text-xs hover:bg-stone-700">
              Cancelar
            </button>
            <button type="submit" disabled={!validacion.ok || ocupado} className="flex-1 bg-white text-stone-950 py-3 rounded-xl font-bold text-xs hover:bg-stone-200 disabled:opacity-50 disabled:cursor-not-allowed">
              {ocupado ? 'Guardando...' : 'Aceptar y Sumar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
