import CampoDinero from '../CampoDinero';
import Dialogo from './Dialogo';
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
    <Dialogo titulo="Registrar pago" alCerrar={cerrar} z="z-[130]">
        <p className="text-tinta-suave text-sm mb-4">Monto recibido de {item.cliente}</p>

        {pendiente > 0 && (
          <div className="mb-4 bg-papel p-3 rounded-xl border border-linea text-xs flex justify-between items-center">
            <span className="text-tinta-suave">Saldo pendiente:</span>
            <button type="button" onClick={() => setMonto(valorDineroInicial(pendiente))} className="font-bold text-oxido underline underline-offset-4">
              Pagar total ({formatearMoneda(pendiente)})
            </button>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); registrar(); }}>
          <div className="space-y-3 mb-6">
            <label className="block text-xs text-tinta-suave">
              Monto ($)
              <CampoDinero
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej: 15.000"
                data-foco
                className="w-full mt-1 bg-papel p-3 rounded-xl border border-linea text-sm text-tinta outline-none focus:border-oxido"
              />
            </label>
            {motivo && <p role="alert" className="text-xs text-peligro">{motivo}</p>}
            <label className="block text-xs text-tinta-suave">
              Método de pago / Nota
              <select value={metodo} onChange={(e) => setMetodo(e.target.value)} className="w-full mt-1 bg-papel p-3 rounded-xl border border-linea text-sm text-tinta outline-none focus:border-oxido">
                {METODOS_PAGO.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={cerrar} className="flex-1 bg-rosa-claro text-tinta py-3 rounded-full font-bold text-sm hover:bg-rosa-medio">
              Cancelar
            </button>
            <button type="submit" disabled={!validacion.ok || ocupado} className="flex-1 bg-rosa text-sobre-rosa py-3 rounded-full font-bold text-sm hover:bg-rosa/90 disabled:opacity-50 disabled:cursor-not-allowed">
              {ocupado ? 'Guardando...' : 'Registrar pago'}
            </button>
          </div>
        </form>
    </Dialogo>
  );
}
