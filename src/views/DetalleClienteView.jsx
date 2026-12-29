import { ArrowLeft, Trash2 } from 'lucide-react';
import Cinta from '../components/Cinta';
import Wordmark from '../components/Wordmark';
import FotosPedido from '../components/FotosPedido';
import IconoWhatsApp from '../components/IconoWhatsApp';
import WhatsAppBoton from '../components/WhatsAppBoton';
import { MEDIDAS_COL_IZQ, MEDIDAS_COL_DER, obtenerMedida } from '../constants/medidas';
import { RECHAZADO } from '../constants/estados';
import { pedidoEsDeCliente, sugerirPedidosSinVincular } from '../domain/clientes';
import { fechaCorta } from '../domain/fechas';
import { medidasExtra } from '../domain/medidas';
import { masRecientes, numeroVisible } from '../domain/pedidos';

const BOTON = 'px-4 rounded-full text-sm border border-linea-fuerte hover:bg-rosa-claro font-semibold';

function ListaMedidas({ medidas, nombres, impresion }) {
  return (
    <div className="flex flex-col gap-y-1.5">
      {nombres.map(([nombre, valor]) => (
        <div key={nombre} className={impresion ? 'flex justify-between border-b border-gray-200 py-1' : 'flex items-center justify-between border-b border-linea pb-1.5'}>
          <span className={impresion ? 'text-gray-800 font-medium' : 'text-tinta-suave font-medium'}>{nombre}</span>
          <strong className={impresion ? 'text-black' : 'text-tinta'}>{valor ?? (obtenerMedida(medidas, nombre) || '—')}</strong>
        </div>
      ))}
    </div>
  );
}

function PedidoDeClienta({ pedido: p, acciones, ir, pedirConfirmacion, setFotoAmpliada, conEspera }) {
  const rechazado = p.estado === RECHAZADO;
  return (
    <div className={`bg-white border p-4 rounded-2xl flex flex-col gap-3 ${rechazado ? 'border-peligro/50' : 'border-linea'}`}>
      <div className="flex items-start justify-between gap-2">
        <button onClick={() => ir('detalle-pedido', { pedidoId: p.id })} className="text-left text-base font-bold hover:underline min-w-0 break-words">
          {p.prenda} (<span className={rechazado ? 'text-peligro' : ''}>{p.estado}</span>) · {numeroVisible(p)}
        </button>
        <button
          onClick={() => pedirConfirmacion({ text: `¿Eliminar definitivamente el pedido "${p.prenda}" (${numeroVisible(p)})?`, action: () => acciones.borrar(p.id) })}
          className="shrink-0 flex items-center justify-center text-tinta-suave hover:text-peligro"
          aria-label={`Eliminar definitivamente ${p.prenda}`}
        ><Trash2 aria-hidden="true" size={16} /></button>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {p.ocultoDashboard ? (
          <button type="button" onClick={() => acciones.restaurar(p.id)} className="text-sm font-bold text-oxido border border-linea-fuerte px-3 rounded-full">Mostrar en el inicio</button>
        ) : (
          <button type="button" onClick={() => acciones.ocultar(p.id)} className="text-sm text-tinta px-3 rounded-full border border-linea-fuerte">Quitar del inicio</button>
        )}
        {p.entrega && <span className="text-xs text-tinta-suave">Entrega {fechaCorta(p.entrega)}</span>}
      </div>
      {p.descripcionDetalle && <p className="text-xs text-tinta bg-white p-2.5 rounded-xl border border-linea"><strong>Detalles:</strong> {p.descripcionDetalle}</p>}
      {rechazado && p.motivoRechazo && (
        <p className="text-xs text-peligro bg-peligro-claro border border-peligro/50 p-2.5 rounded-xl"><strong className="text-peligro block mb-0.5">Motivo de rechazo:</strong> {p.motivoRechazo}</p>
      )}
      {!rechazado && <Cinta item={p} />}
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
      <div className="max-w-2xl mx-auto print:hidden">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="min-w-0">
            <h2 className="text-3xl md:text-4xl break-words">{cliente.nombre}</h2>
            <p className="text-tinta-suave text-sm">{cliente.telefono}{cliente.archivado ? ' · Archivada' : ''}</p>
          </div>
          <button onClick={volver} className="shrink-0 flex items-center gap-1.5 text-tinta border border-linea-fuerte px-3 rounded-full text-sm"><ArrowLeft aria-hidden="true" size={16} />Volver</button>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-2">
          <button onClick={() => ir('nuevo-pedido', { clienteId: cliente.id })} className="col-span-2 bg-oxido text-white px-4 rounded-full text-sm font-bold">Nuevo pedido</button>
          <button onClick={() => ir('editar-cliente', { clienteId: cliente.id })} className={BOTON}>Editar datos y medidas</button>
          <button onClick={() => window.print()} className={BOTON}>Imprimir ficha</button>
          {cliente.archivado ? (
            <button onClick={() => acciones.restaurar(cliente)} className={`col-span-2 sm:col-auto ${BOTON}`}>Restaurar</button>
          ) : (
            <button
              onClick={() => pedirConfirmacion({
                text: `¿Archivar a ${cliente.nombre}? Sus pedidos y pagos se conservan y podés restaurarla.`,
                confirmText: 'Archivar',
                action: async () => { if (await acciones.archivar(cliente)) ir('clientes'); }
              })}
              className={`col-span-2 sm:col-auto ${BOTON}`}
            >
              Archivar
            </button>
          )}
        </div>
        <WhatsAppBoton telefono={cliente.telefono} mensaje={`Hola ${cliente.nombre}, te escribo desde Atelier Kamurina.`} className="mb-8">
          <IconoWhatsApp /> Escribir por WhatsApp
        </WhatsAppBoton>

        <h3 className="titulo text-xl mb-3">Medidas (cm)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm mb-8 bg-white p-4 rounded-2xl border border-linea tabular-nums">
          {columnas.map((col, i) => <ListaMedidas key={i} medidas={cliente.medidas} nombres={col} />)}
          {extras.length > 0 && <div className="sm:col-span-2 mt-3"><ListaMedidas medidas={cliente.medidas} nombres={extras} /></div>}
        </div>

        {sugeridos.length > 0 && (
          <div className="mb-8 bg-white border border-dashed border-oxido/50 rounded-2xl p-4">
            <h3 className="text-base font-bold text-oxido mb-1">Posibles pedidos de esta clienta</h3>
            <p className="text-xs text-tinta-suave mb-3">Coinciden el nombre o el teléfono y no están vinculados a nadie.</p>
            <ul className="space-y-2">
              {sugeridos.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">{p.prenda} · {p.cliente} · {numeroVisible(p)}</span>
                  <button onClick={() => acciones.vincular(p, cliente)} className="shrink-0 bg-oxido text-white font-bold px-3 rounded-full">Vincular</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <h3 className="titulo text-xl mb-3">Historial de pedidos</h3>
        <div className="space-y-4">
          {propios.length === 0 ? (
            <p className="text-tinta-suave text-sm">No hay pedidos vinculados a esta clienta.</p>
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
          <div className="border-b-2 border-oxido pb-3 mb-4 text-black">
            <Wordmark className="w-56 h-auto mb-3" />
            <h1 className="titulo text-xl uppercase text-black">ATELIER KAMURINA - FICHA DE CLIENTE</h1>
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
