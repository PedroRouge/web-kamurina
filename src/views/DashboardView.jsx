import { Banknote, Ellipsis, Plus, Search } from 'lucide-react';
import Cinta from '../components/Cinta';
import IconoWhatsApp from '../components/IconoWhatsApp';
import WhatsAppBoton from '../components/WhatsAppBoton';
import { CONFECCION, ELIGIENDO, EN_CAMINO, ENTREGADO, ESTADOS, LISTO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { coincideBusqueda, pedidoEsDeCliente } from '../domain/clientes';
import { formatearMoneda, parseNumero } from '../domain/numeros';
import { estaPagado, totalPagado } from '../domain/pagos';
import { estaAtrasado, fotosDe, numeroVisible, ordenarPorUrgencia } from '../domain/pedidos';
import { describirEntrega } from '../utils/entrega';

const ESTADOS_FILTRO = [
  { label: 'Todos', value: 'TODOS' },
  { label: 'Eligiendo telas', value: ELIGIENDO },
  { label: 'En confección', value: CONFECCION },
  { label: 'Listo para retirar', value: LISTO },
  { label: 'En camino', value: EN_CAMINO },
  { label: 'Entregado', value: ENTREGADO },
  { label: 'Rechazados', value: RECHAZADO },
  { label: 'Archivados', value: 'ARCHIVADOS' },
  { label: 'Arreglos', value: 'ARREGLOS' }
];

const TONOS = { atrasado: 'text-tiza', pronto: 'text-cinta', neutro: 'text-stone-400' };
const PRIMARIO = 'flex-1 flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-50 px-3 rounded-xl text-sm font-bold';

function TarjetaPedido({ pedido: p, telefono, ir, acciones, abrirPago, alRechazar, pedirConfirmacion, setFotoAmpliada }) {
  const rechazado = p.estado === RECHAZADO;
  const pagado = estaPagado(p);
  const atrasado = estaAtrasado(p);
  const entrega = describirEntrega(p);
  const fotos = fotosDe(p);
  const precio = parseNumero(p.precio);

  const opciones = () => pedirConfirmacion({
    title: 'Quitar o eliminar',
    text: `¿Qué querés hacer con el pedido "${p.prenda}" (${numeroVisible(p)})?`,
    buttons: [
      { text: 'Solo quitar del inicio (queda en el historial)', action: () => acciones.ocultar(p.id), style: 'bg-stone-800 text-white hover:bg-stone-700 text-sm' },
      { text: totalPagado(p) > 0 ? `Eliminar definitivamente (tiene ${formatearMoneda(totalPagado(p))} cobrados)` : 'Eliminar definitivamente', action: () => acciones.borrar(p.id), style: 'bg-red-950/50 text-tiza border border-red-900/60 text-sm' }
    ]
  });

  return (
    <article className={`relative flex flex-col gap-4 min-w-0 rounded-2xl bg-stone-900 p-4 sm:p-5 border transition-colors ${atrasado || rechazado ? 'border-red-900' : 'border-stone-800 hover:border-stone-600'}`}>
      <div className="flex items-center justify-between gap-2 -mt-1.5">
        <p className={`text-sm font-bold first-letter:uppercase ${TONOS[entrega.tono]}`}>{entrega.texto}</p>
        <button onClick={opciones} className="relative z-10 -mr-2 flex items-center justify-center rounded-xl text-stone-400 hover:text-stone-50" aria-label={`Quitar o eliminar el pedido de ${p.cliente}`}>
          <Ellipsis aria-hidden="true" size={20} />
        </button>
      </div>

      <div className="min-w-0 -mt-3">
        <h3 className="titulo text-2xl leading-tight break-words">
          {/* El área táctil del título cubre toda la tarjeta. */}
          <button onClick={() => ir('detalle-pedido', { pedidoId: p.id })} className="text-left after:absolute after:inset-0 after:rounded-2xl">{p.cliente}</button>
        </h3>
        <p className="text-stone-300 break-words">{p.prenda}{p.tela && <span className="text-stone-400">, {p.tela}</span>}</p>
        <p className="text-xs text-stone-500 mt-1 tabular-nums break-all">
          {numeroVisible(p)}{!rechazado && pagado && ` · ganancia ${formatearMoneda(precio - parseNumero(p.gastos))}`}
        </p>
      </div>

      {rechazado ? (
        <p className="text-sm text-stone-300"><strong className="text-tiza">Rechazado.</strong> {p.motivoRechazo}
          {totalPagado(p) > 0 && <strong className="block text-cinta tabular-nums">Seña cobrada {formatearMoneda(totalPagado(p))}</strong>}
        </p>
      ) : (
        <Cinta item={p} />
      )}

      {p.descripcionDetalle && <p className="text-sm text-stone-400 line-clamp-2">{p.descripcionDetalle}</p>}

      {fotos.length > 0 && (
        <div className="relative z-10 flex gap-2 overflow-x-auto">
          {fotos.map((img, i) => (
            <button type="button" key={img} className="shrink-0" onClick={() => setFotoAmpliada(img)}>
              <img src={img} alt={`Foto ${i + 1} del pedido`} width="64" height="64" loading="lazy" className="w-16 h-16 object-cover rounded-xl border border-stone-700" />
            </button>
          ))}
        </div>
      )}

      {p.ocultoDashboard && (
        <button onClick={() => acciones.restaurar(p.id)} className="relative z-10 rounded-xl border border-stone-700 text-sm font-bold text-cinta">
          Restaurar al inicio
        </button>
      )}

      <div className="mt-auto space-y-2">
        <label className="relative z-10 block text-xs text-stone-400">
          Estado
          <select value={p.estado} onChange={(e) => (e.target.value === RECHAZADO ? alRechazar(p.id) : acciones.cambiarEstado(p, e.target.value))} className="mt-1 block w-full bg-stone-950 border border-stone-700 px-2 rounded-xl text-stone-50 font-semibold">
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </label>
        <div className="relative z-10 flex gap-2 flex-wrap">
          {!rechazado && precio > 0 && !pagado && (
            <button onClick={() => abrirPago('pedidos', p.id)} className={PRIMARIO}>
              <Banknote aria-hidden="true" size={18} /> Registrar pago
            </button>
          )}
          <WhatsAppBoton
            telefono={telefono}
            mensaje={`Hola ${p.cliente}, te escribo desde Atelier Kamurina por tu pedido de ${p.prenda} para coordinar detalles y fotos.`}
            className="flex-1"
          >
            <IconoWhatsApp /> WhatsApp
          </WhatsAppBoton>
        </div>
      </div>
    </article>
  );
}

function TarjetaArreglo({ arreglo: a, abrirPago }) {
  return (
    <article className="min-w-0 rounded-2xl bg-stone-900 border border-stone-800 p-4 sm:p-5 space-y-4">
      <div>
        <h3 className="titulo text-2xl break-words">{a.cliente}</h3>
        <p className="texto-libre text-stone-300">{a.descripcion}</p>
      </div>
      <Cinta item={a} />
      {!estaPagado(a) && parseNumero(a.precio) > 0 && (
        <button onClick={() => abrirPago('arreglos', a.id)} className={`${PRIMARIO} w-full`}>
          <Banknote aria-hidden="true" size={18} /> Registrar pago
        </button>
      )}
    </article>
  );
}

export default function DashboardView({
  totalPedidosActivos, cobradoDelMes, ir, filtros, setFiltro, pedidos, clientes, arreglos,
  acciones, abrirPago, alRechazar, pedirConfirmacion, setFotoAmpliada
}) {
  const filtroEstado = filtros.estado || 'TODOS';
  const busqueda = filtros.busquedaPedidos || '';
  const arreglosActivos = arreglos.filter((a) => a.estado === 'activo');
  const atrasados = pedidos.filter((p) => !p.ocultoDashboard && estaAtrasado(p)).length;

  const pedidosFiltrados = ordenarPorUrgencia(pedidos).filter((p) => {
    if (p.estado === PENDIENTE) return false;
    if (!coincideBusqueda(busqueda, p.cliente, p.prenda, p.id, p.numero)) return false;
    if (filtroEstado === 'ARCHIVADOS') return Boolean(p.ocultoDashboard);
    if (p.ocultoDashboard) return false;
    if (filtroEstado === 'TODOS') return p.estado !== RECHAZADO;
    return p.estado === filtroEstado;
  });

  const vacio = () => {
    if (busqueda) return 'Ningún pedido coincide con la búsqueda.';
    if (filtroEstado === 'ARCHIVADOS') return 'No hay pedidos archivados.';
    if (filtroEstado === 'TODOS') return 'Todavía no hay pedidos. Cargá el primero con "Nuevo pedido".';
    return 'No hay pedidos con ese estado.';
  };

  return (
    <div>
      <h2 className="sr-only">Pedidos</h2>
      <p className="mb-5 text-stone-400 text-sm flex flex-wrap items-baseline gap-x-5 gap-y-1 tabular-nums">
        <span><strong className="titulo text-4xl text-stone-50 mr-1.5">{totalPedidosActivos}</strong>en curso</span>
        {atrasados > 0 && <span className="text-tiza"><strong className="titulo text-4xl mr-1.5">{atrasados}</strong>{atrasados === 1 ? 'atrasado' : 'atrasados'}</span>}
        <span>Cobrado este mes <strong className="text-salvia text-base">{formatearMoneda(cobradoDelMes)}</strong></span>
      </p>

      <div className="flex gap-2 mb-3">
        <div className="relative flex-1 min-w-0">
          <Search aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none" />
          <input
            type="search"
            placeholder="Clienta, prenda o número"
            aria-label="Buscar pedidos"
            value={busqueda}
            onChange={(e) => setFiltro('busquedaPedidos', e.target.value)}
            className="w-full bg-stone-900 border border-stone-700 py-2.5 pl-10 pr-3 rounded-xl"
          />
        </div>
        <button onClick={() => ir('nuevo-pedido')} className="hidden sm:flex items-center gap-1.5 bg-cinta text-stone-950 px-4 rounded-xl font-bold text-sm whitespace-nowrap">
          <Plus aria-hidden="true" size={18} /> Nuevo pedido
        </button>
      </div>

      <div role="group" aria-label="Filtrar por estado" className="scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 flex md:flex-wrap gap-2 overflow-x-auto py-1 mb-4">
        {ESTADOS_FILTRO.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFiltro('estado', value)}
            aria-pressed={filtroEstado === value}
            className={`shrink-0 text-sm px-4 rounded-full border font-semibold whitespace-nowrap ${filtroEstado === value ? 'bg-stone-100 text-stone-950 border-stone-100' : 'text-stone-300 border-stone-700 hover:border-stone-500'}`}
          >
            {label}
            {value === 'ARREGLOS' && arreglosActivos.length > 0 && <span className="ml-1.5 tabular-nums">{arreglosActivos.length}</span>}
          </button>
        ))}
      </div>

      {filtroEstado === 'ARREGLOS' ? (
        <div className="grid gap-3 md:grid-cols-2 items-start">
          {arreglosActivos.length === 0
            ? <p className="col-span-full text-stone-400 text-center py-12">No hay arreglos activos.</p>
            : arreglosActivos.map((a) => <TarjetaArreglo key={a.id} arreglo={a} abrirPago={abrirPago} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {pedidosFiltrados.length === 0
            ? <p className="col-span-full text-stone-400 text-center py-12">{vacio()}</p>
            : pedidosFiltrados.map((p) => (
              <TarjetaPedido
                key={p.id}
                pedido={p}
                telefono={p.telefono || clientes.find((c) => pedidoEsDeCliente(p, c))?.telefono}
                ir={ir}
                acciones={acciones}
                abrirPago={abrirPago}
                alRechazar={alRechazar}
                pedirConfirmacion={pedirConfirmacion}
                setFotoAmpliada={setFotoAmpliada}
              />
            ))}
        </div>
      )}
    </div>
  );
}
