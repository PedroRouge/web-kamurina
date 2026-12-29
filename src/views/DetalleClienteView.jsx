import FotosPedido from '../components/FotosPedido';
import IconoWhatsApp from '../components/IconoWhatsApp';
import WhatsAppBoton from '../components/WhatsAppBoton';
import { MEDIDAS_COL_IZQ, MEDIDAS_COL_DER, obtenerMedida } from '../constants/medidas';
import { RECHAZADO } from '../constants/estados';
import { pedidoEsDeCliente, sugerirPedidosSinVincular } from '../domain/clientes';
import { fechaCorta } from '../domain/fechas';
import { medidasExtra } from '../domain/medidas';
import { formatearMoneda } from '../domain/numeros';
import { masRecientes, numeroVisible } from '../domain/pedidos';

const BOTON = 'bg-stone-800 px-4 py-3 sm:py-2 rounded-xl text-sm sm:text-xs border border-stone-700 hover:bg-stone-700 font-medium';

function ListaMedidas({ medidas, nombres, impresion }) {
  return (
    <div className="flex flex-col gap-y-1.5">
      {nombres.map(([nombre, valor]) => (
        <div key={nombre} className={impresion ? 'flex justify-between border-b border-gray-200 py-1' : 'flex items-center justify-between border-b border-stone-800/60 pb-1.5'}>
          <span className={impresion ? 'text-gray-800 font-medium' : 'text-stone-400 font-medium'}>{nombre}</span>
          <strong className={impresion ? 'text-black' : 'text-white'}>{valor ?? (obtenerMedida(medidas, nombre) || '—')}</strong>
        </div>
      ))}
    </div>
  );
}

function PedidoDeClienta({ pedido: p, acciones, ir, pedirConfirmacion, setFotoAmpliada, conEspera }) {
  const rechazado = p.estado === RECHAZADO;
  return (
    <div className={`bg-stone-950/40 border p-4 rounded-2xl flex flex-col gap-3 ${rechazado ? 'border-red-900/50' : 'border-stone-800'}`}>
      <div className="flex items-start justify-between gap-2">
        <button onClick={() => ir('detalle-pedido', { pedidoId: p.id })} className="text-left text-xs font-bold hover:underline">
          {p.prenda} (<span className={rechazado ? 'text-red-400' : ''}>{p.estado}</span>) · {numeroVisible(p)}
        </button>
        <button
          onClick={() => pedirConfirmacion({ text: `¿Eliminar definitivamente el pedido "${p.prenda}" (${numeroVisible(p)})?`, action: () => acciones.borrar(p.id) })}
          className="tap-target text-stone-600 hover:text-red-400 text-xs p-1"
          aria-label="Eliminar definitivamente"
        >✕</button>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {p.ocultoDashboard ? (
          <button type="button" onClick={() => acciones.restaurar(p.id)} className="text-[11px] font-bold bg-white text-stone-950 px-2.5 py-1 rounded-lg">Mostrar en Dashboard</button>
        ) : (
          <button type="button" onClick={() => acciones.ocultar(p.id)} className="text-[11px] text-stone-400 bg-stone-900 px-2.5 py-1 rounded-lg border border-stone-800">Quitar del Dashboard</button>
        )}
        {p.entrega && <span className="text-xs text-stone-400">Entrega {fechaCorta(p.entrega)}</span>}
      </div>
      {p.descripcionDetalle && <p className="text-xs text-stone-300 bg-stone-900/60 p-2.5 rounded-xl border border-stone-800"><strong>Detalles:</strong> {p.descripcionDetalle}</p>}
      {rechazado && p.motivoRechazo && (
        <p className="text-xs text-red-200 bg-red-950/40 border border-red-900/50 p-2.5 rounded-xl"><strong className="text-red-400 block mb-0.5">Motivo de rechazo:</strong> {p.motivoRechazo}</p>
      )}
      <div className="text-sm font-semibold">{p.precio > 0 ? formatearMoneda(p.precio) : 'Sin precio asignado'}</div>
      <FotosPedido titulo="Fotos" pedido={p} acciones={acciones} pedirConfirmacion={pedirConfirmacion} setFotoAmpliada={setFotoAmpliada} conEspera={conEspera} />
    </div>
  );
}

export default function DetalleClienteView({ cliente, clientes, pedidos, ir, volver, acciones, accionesPedido, pedirConfirmacion, setFotoAmpliada, conEspera }) {
  const propios = pedidos.filter((p) => pedidoEsDeCliente(p, cliente)).sort(masRecientes);
  const sugeridos = sugerirPedidosSinVincular(cliente, pedidos, clientes);
  const extras = medidasExtra(cliente.medidas);
  const columnas = [MEDIDAS_COL_IZQ, MEDIDAS_COL_DER].map((col) => col.map((m) => [m]));

  return (
    <>
      <div className="bg-stone-900/40 backdrop-blur-md border border-stone-800 p-5 md:p-8 rounded-3xl max-w-2xl mx-auto print:hidden">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="min-w-0">
            <h2 className="text-2xl md:text-3xl font-bold mb-1 break-words">{cliente.nombre}</h2>
            <p className="text-stone-400 text-sm">{cliente.telefono}{cliente.archivado ? ' · Archivada' : ''}</p>
          </div>
          <button onClick={volver} className="tap-target flex-shrink-0 text-stone-400 hover:text-white text-sm">Volver</button>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
          <button onClick={() => ir('nuevo-pedido', { clienteId: cliente.id })} className="bg-white text-stone-950 px-4 py-3 sm:py-2 rounded-xl text-sm sm:text-xs font-bold">Nuevo pedido</button>
          <button onClick={() => ir('editar-cliente', { clienteId: cliente.id })} className={BOTON}>Editar Datos y Medidas</button>
          <button onClick={() => window.print()} className={BOTON}>Imprimir Ficha</button>
          {cliente.archivado ? (
            <button onClick={() => acciones.restaurar(cliente)} className={BOTON}>Restaurar</button>
          ) : (
            <button
              onClick={() => pedirConfirmacion({
                text: `¿Archivar a ${cliente.nombre}? Sus pedidos y pagos se conservan y podés restaurarla.`,
                confirmText: 'Archivar',
                action: async () => { if (await acciones.archivar(cliente)) ir('clientes'); }
              })}
              className={BOTON}
            >
              Archivar
            </button>
          )}
        </div>
        <WhatsAppBoton telefono={cliente.telefono} mensaje={`Hola ${cliente.nombre}, te escribo desde Atelier Kamurina.`} className="mb-8">
          <IconoWhatsApp /> Escribir por WhatsApp
        </WhatsAppBoton>

        <h3 className="text-lg font-semibold mb-3">Medidas Registradas</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 text-xs mb-8 bg-stone-950/50 p-4 rounded-2xl border border-stone-800">
          {columnas.map((col, i) => <ListaMedidas key={i} medidas={cliente.medidas} nombres={col} />)}
          {extras.length > 0 && <div className="sm:col-span-2 mt-3"><ListaMedidas medidas={cliente.medidas} nombres={extras} /></div>}
        </div>

        {sugeridos.length > 0 && (
          <div className="mb-8 bg-amber-950/30 border border-amber-900/50 rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-amber-200 mb-1">Posibles pedidos de esta clienta</h3>
            <p className="text-[11px] text-stone-400 mb-3">Coinciden el nombre o el teléfono y no están vinculados a nadie.</p>
            <ul className="space-y-2">
              {sugeridos.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-xs">
                  <span className="min-w-0">{p.prenda} · {p.cliente} · {numeroVisible(p)}</span>
                  <button onClick={() => acciones.vincular(p, cliente)} className="tap-target bg-white text-stone-950 font-bold px-3 py-1.5 rounded-lg">Vincular</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <h3 className="text-lg font-semibold mb-3">Historial de Pedidos</h3>
        <div className="space-y-4">
          {propios.length === 0 ? (
            <p className="text-stone-500 text-xs italic">No hay pedidos vinculados a esta clienta.</p>
          ) : (
            propios.map((p) => (
              <PedidoDeClienta key={p.id} pedido={p} acciones={accionesPedido} ir={ir} pedirConfirmacion={pedirConfirmacion} setFotoAmpliada={setFotoAmpliada} conEspera={conEspera} />
            ))
          )}
        </div>
      </div>

      {/* Plantilla de impresión */}
      <div className="print-ficha-exclusiva hidden">
        <div className="flex flex-col h-[calc(100vh-2.2cm)]">
          <div className="border-b-2 border-black pb-2 mb-4">
            <h1 className="text-3xl font-serif font-bold tracking-tight text-black">ATELIER KAMURINA - FICHA DE CLIENTE</h1>
          </div>
          <div className="mb-4 space-y-1">
            <p className="text-xl font-bold text-black">Cliente: {cliente.nombre}</p>
            <p className="text-sm text-gray-700">Teléfono: {cliente.telefono}</p>
          </div>
          <h3 className="text-md font-bold uppercase tracking-wider border-b border-gray-400 pb-1 mb-2 text-black">Medidas Registradas</h3>
          <div className="grid grid-cols-2 gap-x-8 text-sm mb-4 shrink-0">
            {columnas.map((col, i) => <ListaMedidas key={i} medidas={cliente.medidas} nombres={col} impresion />)}
            {extras.length > 0 && <ListaMedidas medidas={cliente.medidas} nombres={extras} impresion />}
          </div>
          <div className="w-full flex-1 flex flex-col pb-2">
            <h3 className="text-md font-bold text-black mb-2 uppercase tracking-wider">Notas:</h3>
            <div className="flex-1 w-full border-2 border-dashed border-gray-400 rounded-xl p-4" />
          </div>
        </div>
      </div>
    </>
  );
}
