import { useState } from 'react';
import { ArrowLeft, Trash2, X } from 'lucide-react';
import CampoDinero from '../components/CampoDinero';
import Cinta from '../components/Cinta';
import WhatsAppBoton from '../components/WhatsAppBoton';
import IconoWhatsApp from '../components/IconoWhatsApp';
import FotosPedido from '../components/FotosPedido';
import { ESTADOS, RECHAZADO } from '../constants/estados';
import { errorDeImporte, formatearMoneda, parseNumero, valorDineroInicial } from '../domain/numeros';
import { errorDePrecio, estaPagado, saldo, totalPagado } from '../domain/pagos';
import { camposCambiados, numeroVisible } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

const CAMPO = 'w-full min-w-0 bg-stone-950 p-3 rounded-xl border border-stone-700 text-stone-50';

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
function FormPedido({ pedido, telas, alGuardar, alRechazar }) {
  const [inicial] = useState(() => valoresDe(pedido));
  const [error, setError] = useState('');

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const actual = Object.fromEntries(new FormData(form));
    actual.descripcionDetalle = actual.descripcionDetalle.trim();
    // El estado se compara con el actual: el diálogo de rechazo lo cambia sin pasar por este formulario.
    const cambios = camposCambiados({ ...inicial, estado: pedido.estado || '' }, actual);
    const invalido = (cambios.precio !== undefined && errorDePrecio(pedido, cambios.precio))
      || (cambios.gastos !== undefined && errorDeImporte(cambios.gastos, 'Los gastos'))
      || '';
    setError(invalido);
    if (invalido) return;
    await alGuardar(cambios);
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-sm">
        <label className="text-stone-400 text-xs">Prenda
          <input name="prenda" defaultValue={inicial.prenda} className={`${CAMPO} mt-1`} required />
        </label>
        <label className="text-stone-400 text-xs">Tela
          <select name="tela" defaultValue={inicial.tela} className={`${CAMPO} mt-1`}>
            <option value="">Ninguna</option>
            {telas.map((t) => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
            {inicial.tela && !telas.some((t) => t.nombre === inicial.tela) && <option value={inicial.tela}>{inicial.tela}</option>}
          </select>
        </label>
        <label className="text-stone-400 text-xs">Precio Total ($)
          <CampoDinero name="precio" defaultValue={inicial.precio} placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-400 text-xs">Gastos de Materiales ($)
          <CampoDinero name="gastos" defaultValue={inicial.gastos} placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-400 text-xs">Fecha de Entrega Estimada
          <input name="entrega" type="date" defaultValue={inicial.entrega} className={`${CAMPO} mt-1`} />
        </label>
        <label className="text-stone-400 text-xs">Estado Confección / Logística
          <select
            key={pedido.estado}
            name="estado"
            defaultValue={pedido.estado || ''}
            onChange={(e) => {
              if (e.target.value !== RECHAZADO || pedido.estado === RECHAZADO) return;
              e.target.value = pedido.estado || '';
              alRechazar(pedido.id);
            }} className={`${CAMPO} mt-1 font-bold`} required>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2 text-stone-400 text-xs">Notas adicionales / Descripción interna
          <textarea name="descripcionDetalle" rows="3" defaultValue={inicial.descripcionDetalle} placeholder="Notas internas, detalles del pedido, observaciones..." className={`${CAMPO} mt-1 text-sm resize-none`} />
        </label>
      </div>
      {error && <p role="alert" className="text-tiza text-sm mb-3">{error}</p>}
      <button type="submit" disabled={ocupado} className="w-full bg-stone-100 text-stone-950 py-3 rounded-xl font-bold mb-6 hover:bg-white disabled:opacity-50">
        {ocupado ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </form>
  );
}

function Pagos({ pedido, abrirPago, pedirConfirmacion, eliminarPago }) {
  const pagos = pedido.pagos || [];
  const abonado = totalPagado(pedido);
  const precio = parseNumero(pedido.precio);
  const pagado = estaPagado(pedido);
  const rechazado = pedido.estado === RECHAZADO;

  return (
    <div className="pespunte pt-6 mb-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h3 className="titulo text-xl">Pagos y señas</h3>
        <span className={`text-sm font-bold ${rechazado ? 'text-tiza' : pagado ? 'text-salvia' : 'text-cinta'}`}>
          {rechazado ? 'Rechazado' : pagado ? 'Pagado' : precio > 0 ? `Saldo ${formatearMoneda(saldo(pedido))}` : 'Sin precio'}
        </span>
      </div>

      <div className="mb-5">
        <Cinta item={pedido} />
        {rechazado && abonado > 0 && <p className="text-sm text-tiza mt-2">Hay {formatearMoneda(abonado)} cobrados en un pedido rechazado. Si los devolviste, eliminá el pago.</p>}
      </div>

      {pagos.length > 0 && (
        <ul className="space-y-2.5 mb-5">
          {pagos.map((pago) => (
            <li key={pago.id} className="flex justify-between items-center gap-2 bg-stone-950 py-1 pl-3 pr-1 rounded-xl border border-stone-800 text-sm">
              <span className="flex flex-wrap items-center gap-x-3 min-w-0 tabular-nums">
                <span className="font-bold text-salvia">{formatearMoneda(pago.monto)}</span>
                <span className="text-stone-300">{pago.metodo}</span>
                <span className="text-stone-400 text-xs">{pago.fecha}</span>
              </span>
              <button
                type="button"
                onClick={() => pedirConfirmacion({ text: `¿Eliminar este pago de ${formatearMoneda(pago.monto)}?`, action: () => eliminarPago('pedidos', pedido, pago) })}
                className="shrink-0 flex items-center justify-center text-stone-400 hover:text-tiza"
                aria-label={`Eliminar pago de ${formatearMoneda(pago.monto)}`}
              ><X aria-hidden="true" size={18} /></button>
            </li>
          ))}
        </ul>
      )}

      {!rechazado && precio > 0 && !pagado && (
        <button type="button" onClick={() => abrirPago('pedidos', pedido.id)} className="w-full bg-cinta text-stone-950 py-3 rounded-xl font-bold text-sm">
          Registrar pago o seña
        </button>
      )}
    </div>
  );
}

export default function DetallePedidoView({ pedido, telas, clientes, ir, volver, acciones, abrirPago, eliminarPago, pedirConfirmacion, setFotoAmpliada, conEspera, alRechazar }) {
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
    <div className={`bg-stone-900 border p-4 sm:p-6 md:p-10 rounded-3xl max-w-3xl mx-auto ${esRechazado ? 'border-red-900' : 'border-stone-800'}`}>
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h2 className="text-3xl break-words">{pedido.cliente}</h2>
          <p className="text-stone-400 text-sm break-words">{pedido.prenda} · {numeroVisible(pedido)}</p>
        </div>
        <button onClick={volver} className="shrink-0 flex items-center gap-1.5 text-stone-300 border border-stone-700 px-3 rounded-xl text-sm"><ArrowLeft aria-hidden="true" size={16} />Volver</button>
      </div>

      {esRechazado && pedido.motivoRechazo && (
        <div className="bg-red-950/40 border border-red-900/60 p-4 rounded-2xl mb-6 text-sm text-red-300">
          <strong>Pedido rechazado.</strong> Motivo: {pedido.motivoRechazo}
        </div>
      )}

      <FormPedido key={pedido.id} pedido={pedido} telas={telas} alGuardar={guardar} alRechazar={alRechazar} />
      <Pagos pedido={pedido} abrirPago={abrirPago} pedirConfirmacion={pedirConfirmacion} eliminarPago={eliminarPago} />

      <WhatsAppBoton telefono={telefono} mensaje={`Hola ${pedido.cliente}, te escribo desde Atelier Kamurina por tu pedido de ${pedido.prenda}.`} className="mb-8">
        <IconoWhatsApp /> Escribir por WhatsApp
      </WhatsAppBoton>

      <FotosPedido pedido={pedido} acciones={acciones} pedirConfirmacion={pedirConfirmacion} setFotoAmpliada={setFotoAmpliada} conEspera={conEspera} />

      <div className="mt-8 pt-6 pespunte flex justify-end">
        <button
          type="button"
          onClick={() => pedirConfirmacion({
            text: `¿Qué querés hacer con el pedido "${pedido.prenda}" (${numeroVisible(pedido)})?`,
            buttons: [
              { text: 'Solo quitar del inicio (queda en el historial)', action: salirY(acciones.ocultar), style: 'bg-stone-800 text-white hover:bg-stone-700 text-sm' },
              { text: totalPagado(pedido) > 0 ? `Eliminar definitivamente (tiene ${formatearMoneda(totalPagado(pedido))} cobrados)` : 'Eliminar definitivamente', action: salirY(acciones.borrar), style: 'bg-red-950/50 text-tiza border border-red-900/60 text-sm' }
            ]
          })}
          className="flex items-center justify-center gap-2 text-tiza border border-red-900 hover:bg-red-950/50 px-4 rounded-xl text-sm font-bold w-full sm:w-auto"
        >
          <Trash2 aria-hidden="true" size={16} /> Eliminar pedido
        </button>
      </div>
    </div>
  );
}
