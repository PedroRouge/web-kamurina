import { useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import WhatsAppBoton from '../components/WhatsAppBoton';
import IconoWhatsApp from '../components/IconoWhatsApp';
import FotosPedido from '../components/FotosPedido';
import { ESTADOS, RECHAZADO } from '../constants/estados';
import { formatearMoneda, parseNumero, valorDineroInicial } from '../domain/numeros';
import { estaPagado, saldo, totalPagado } from '../domain/pagos';
import { camposCambiados, numeroVisible } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

const CAMPO = 'w-full bg-stone-950 p-3 rounded-xl border border-stone-800 outline-none focus:border-stone-500 text-white';

const valoresDe = (p) => ({
  prenda: p.prenda || '',
  tela: p.tela || '',
  precio: valorDineroInicial(p.precio),
  gastos: valorDineroInicial(p.gastos),
  entrega: p.entrega || '',
  estado: p.estado || '',
  descripcionDetalle: p.descripcionDetalle || ''
});

/** Guarda solo lo que se cambió respecto de lo que había al abrir el formulario. */
function FormPedido({ pedido, telas, alGuardar }) {
  const [inicial] = useState(() => valoresDe(pedido));
  const [error, setError] = useState('');

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const actual = Object.fromEntries(new FormData(form));
    actual.descripcionDetalle = actual.descripcionDetalle.trim();
    const cambios = camposCambiados(inicial, actual);
    const malo = ['precio', 'gastos'].find((c) => cambios[c] && Number.isNaN(parseNumero(cambios[c], NaN)));
    if (malo) return setError(`El campo ${malo} no es un número válido.`);
    setError('');
    await alGuardar(cambios);
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-sm">
        <label className="text-stone-500 text-xs">Prenda
          <input name="prenda" defaultValue={inicial.prenda} className={`${CAMPO} mt-1`} required />
        </label>
        <label className="text-stone-500 text-xs">Tela
          <select name="tela" defaultValue={inicial.tela} className={`${CAMPO} mt-1`}>
            <option value="">Ninguna</option>
            {telas.map((t) => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
            {inicial.tela && !telas.some((t) => t.nombre === inicial.tela) && <option value={inicial.tela}>{inicial.tela}</option>}
          </select>
        </label>
        <label className="text-stone-500 text-xs">Precio Total ($)
          <CampoDinero name="precio" defaultValue={inicial.precio} placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-500 text-xs">Gastos de Materiales ($)
          <CampoDinero name="gastos" defaultValue={inicial.gastos} placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-500 text-xs">Fecha de Entrega Estimada
          <input name="entrega" type="date" defaultValue={inicial.entrega} className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-500 text-xs">Estado Confección / Logística
          <select name="estado" defaultValue={inicial.estado} className={`${CAMPO} mt-1 font-bold`} required>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2 text-stone-500 text-xs">Notas adicionales / Descripción interna
          <textarea name="descripcionDetalle" rows="3" defaultValue={inicial.descripcionDetalle} placeholder="Notas internas, detalles del pedido, observaciones..." className={`${CAMPO} mt-1 text-sm resize-none`} />
        </label>
      </div>
      {error && <p role="alert" className="text-red-400 text-xs mb-3">{error}</p>}
      <button type="submit" disabled={ocupado} className="w-full bg-stone-800 text-white py-3 rounded-xl font-bold mb-6 hover:bg-stone-700 disabled:opacity-50">
        {ocupado ? 'Guardando...' : 'Guardar Información'}
      </button>
    </form>
  );
}

function Pagos({ pedido, abrirPago, pedirConfirmacion, eliminarPago }) {
  const pagos = pedido.pagos || [];
  const abonado = totalPagado(pedido);
  const precio = parseNumero(pedido.precio);
  const pagado = estaPagado(pedido);
  const porcentaje = precio > 0 ? Math.min(100, Math.round((abonado / precio) * 100)) : 0;

  return (
    <div className="bg-stone-950/80 border border-stone-800 p-6 rounded-2xl mb-6 shadow-inner">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <h3 className="text-base font-bold text-white">Control de Pagos y Adelantos</h3>
        <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${pagado ? 'bg-emerald-950 text-emerald-300 border border-emerald-900/50' : 'bg-amber-950 text-amber-300 border border-amber-900/50'}`}>
          {pagado ? 'Pagado Total' : precio > 0 ? `Saldo Pendiente: ${formatearMoneda(saldo(pedido))}` : 'Sin precio'}
        </span>
      </div>

      <div className="w-full bg-stone-900 h-3 rounded-full overflow-hidden mb-4 border border-stone-800">
        <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${porcentaje}%` }} />
      </div>
      <div className="flex justify-between text-xs text-stone-400 mb-5">
        <span>Abonado: <strong className="text-white">{formatearMoneda(abonado)}</strong></span>
        <span>Total prenda: <strong className="text-white">{formatearMoneda(precio)}</strong> ({porcentaje}%)</span>
      </div>

      {pagos.length > 0 && (
        <ul className="space-y-2.5 mb-5">
          {pagos.map((pago) => (
            <li key={pago.id} className="flex justify-between items-center bg-stone-900/90 p-3 rounded-xl border border-stone-800 text-xs">
              <span className="flex items-center gap-3">
                <span className="font-bold text-emerald-400 text-sm">{formatearMoneda(pago.monto)}</span>
                <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded text-[11px]">{pago.metodo}</span>
                <span className="text-stone-500 text-[11px]">{pago.fecha}</span>
              </span>
              <button
                type="button"
                onClick={() => pedirConfirmacion({ text: `¿Eliminar este pago de ${formatearMoneda(pago.monto)}?`, action: () => eliminarPago('pedidos', pedido, pago) })}
                className="tap-target text-stone-400 hover:text-red-400 p-1 font-bold text-sm"
                aria-label={`Eliminar pago de ${formatearMoneda(pago.monto)}`}
              >✕</button>
            </li>
          ))}
        </ul>
      )}

      {precio > 0 && !pagado && (
        <button type="button" onClick={() => abrirPago('pedidos', pedido.id)} className="w-full bg-white text-stone-950 py-3.5 rounded-xl font-bold text-xs md:text-sm hover:bg-stone-200 shadow-lg">
          + Registrar Nuevo Pago / Seña
        </button>
      )}
    </div>
  );
}

export default function DetallePedidoView({ pedido, telas, clientes, ir, volver, acciones, abrirPago, eliminarPago, pedirConfirmacion, setFotoAmpliada, conEspera }) {
  const esRechazado = pedido.estado === RECHAZADO;
  const telefono = pedido.telefono || clientes.find((c) => c.id === pedido.clienteId || (c.authUid && c.authUid === pedido.clienteId))?.telefono;

  const guardar = async (cambios) => {
    if (Object.keys(cambios).length === 0 || await acciones.editar(pedido, cambios)) ir('dashboard');
  };
  const salirY = (accion) => () => {
    ir('dashboard');
    accion(pedido.id);
  };

  return (
    <div className={`bg-stone-900/40 backdrop-blur-md border p-5 md:p-10 rounded-3xl max-w-3xl mx-auto ${esRechazado ? 'border-red-900/60' : 'border-stone-800'}`}>
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h2 className="text-xl md:text-2xl font-bold mb-1">Detalle del Pedido</h2>
          <p className="text-stone-400 text-sm">Cliente: <strong className="text-white">{pedido.cliente}</strong> <span className="text-stone-500">({numeroVisible(pedido)})</span></p>
        </div>
        <button onClick={volver} className="tap-target flex-shrink-0 text-stone-400 hover:text-white bg-stone-800/50 px-3 py-1.5 rounded-xl text-xs">Volver</button>
      </div>

      {esRechazado && pedido.motivoRechazo && (
        <div className="bg-red-950/40 border border-red-900/60 p-4 rounded-2xl mb-6 text-sm text-red-300">
          <strong>Solicitud Rechazada.</strong> Motivo: {pedido.motivoRechazo}
        </div>
      )}

      <FormPedido key={pedido.id} pedido={pedido} telas={telas} alGuardar={guardar} />
      <Pagos pedido={pedido} abrirPago={abrirPago} pedirConfirmacion={pedirConfirmacion} eliminarPago={eliminarPago} />

      <WhatsAppBoton telefono={telefono} mensaje={`Hola ${pedido.cliente}, te escribo desde Atelier Kamurina por tu pedido de ${pedido.prenda}.`} className="mb-8">
        <IconoWhatsApp /> Abrir chat de WhatsApp con la clienta
      </WhatsAppBoton>

      <FotosPedido pedido={pedido} acciones={acciones} pedirConfirmacion={pedirConfirmacion} setFotoAmpliada={setFotoAmpliada} conEspera={conEspera} />

      <div className="mt-8 pt-6 border-t border-stone-800 flex flex-col-reverse sm:flex-row justify-between items-center gap-4">
        <button type="button" onClick={() => ir('dashboard')} className="text-stone-400 hover:text-white bg-stone-800/60 px-4 py-2.5 rounded-xl text-xs font-bold w-full sm:w-auto">
          ← Volver al Dashboard
        </button>
        <button
          type="button"
          onClick={() => pedirConfirmacion({
            text: `¿Qué querés hacer con el pedido "${pedido.prenda}" (${numeroVisible(pedido)})?`,
            buttons: [
              { text: 'Solo quitar del Dashboard (queda en el historial)', action: salirY(acciones.ocultar), style: 'bg-stone-800 text-white hover:bg-stone-700 text-xs' },
              { text: totalPagado(pedido) > 0 ? `Eliminar definitivamente (tiene ${formatearMoneda(totalPagado(pedido))} cobrados)` : 'Eliminar definitivamente', action: salirY(acciones.borrar), style: 'bg-red-950/40 text-red-400 border border-red-900/50 text-xs' }
            ]
          })}
          className="bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-900/50 px-4 py-2.5 rounded-xl text-xs font-bold w-full sm:w-auto"
        >
          Eliminar Pedido
        </button>
      </div>
    </div>
  );
}
