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

const TONOS = { atrasado: 'text-peligro', pronto: 'text-oxido', neutro: 'text-tinta-suave' };
const PRIMARIO = 'flex-1 flex items-center justify-center gap-2 bg-rosa-claro hover:bg-rosa-medio text-tinta px-3 rounded-full text-sm font-bold whitespace-nowrap [&>svg]:shrink-0';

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
      { text: 'Solo quitar del inicio (queda en el historial)', action: () => acciones.ocultar(p.id), style: 'bg-rosa-claro text-tinta hover:bg-rosa-medio text-sm' },
      { text: totalPagado(p) > 0 ? `Eliminar definitivamente (tiene ${formatearMoneda(totalPagado(p))} cobrados)` : 'Eliminar definitivamente', action: () => acciones.borrar(p.id), style: 'bg-peligro-claro text-peligro border border-peligro/50 text-sm' }
    ]
  });

  return (
    <article className={`relative flex flex-col gap-4 min-w-0 rounded-2xl bg-superficie p-4 sm:p-5 border transition-colors ${atrasado || rechazado ? 'border-peligro/50' : 'border-linea hover:border-oxido'}`}>
      <div className="flex items-center justify-between gap-2 -mt-1.5">
        <p className={`text-sm font-bold first-letter:uppercase ${TONOS[entrega.tono]}`}>{entrega.texto}</p>
        <button onClick={opciones} className="relative z-10 -mr-2 flex items-center justify-center rounded-xl text-tinta-suave hover:text-tinta" aria-label={`Quitar o eliminar el pedido de ${p.cliente}`}>
          <Ellipsis aria-hidden="true" size={20} />
        </button>
      </div>

      <div className="min-w-0 -mt-3">
        <h3 className="titulo text-2xl leading-tight break-words">
          {/* El área táctil del título cubre toda la tarjeta. */}
          <button onClick={() => ir('detalle-pedido', { pedidoId: p.id })} className="text-left after:absolute after:inset-0 after:rounded-2xl">{p.cliente}</button>
        </h3>
        <p className="text-tinta break-words">{p.prenda}{p.tela && <span className="text-tinta-suave">, {p.tela}</span>}</p>
        <p className="text-xs text-tinta-suave mt-1 tabular-nums break-all">
          {numeroVisible(p)}{!rechazado && pagado && ` · ganancia ${formatearMoneda(precio - parseNumero(p.gastos))}`}
        </p>
      </div>

      {rechazado ? (
        <p className="text-sm text-tinta"><strong className="text-peligro">Rechazado.</strong> {p.motivoRechazo}
          {totalPagado(p) > 0 && <strong className="block text-oxido tabular-nums">Seña cobrada {formatearMoneda(totalPagado(p))}</strong>}
        </p>
      ) : (
        <Cinta item={p} />
      )}

      {p.descripcionDetalle && <p className="text-sm text-tinta-suave line-clamp-2">{p.descripcionDetalle}</p>}

      {fotos.length > 0 && (
        <div className="scrollbar-hide relative z-10 flex gap-2 overflow-x-auto snap-x">
          {fotos.map((img, i) => (
            <button type="button" key={img} className={`shrink-0 snap-start ${fotos.length === 1 ? 'w-full' : 'w-[78%]'}`} onClick={() => setFotoAmpliada(img)}>
              <img src={img} alt={`Foto ${i + 1} del pedido`} width="320" height="240" loading="lazy" className="foto w-full aspect-square object-cover rounded-xl bg-papel" />
            </button>
          ))}
        </div>
      )}

      {p.ocultoDashboard && (
        <button onClick={() => acciones.restaurar(p.id)} className="relative z-10 rounded-xl border border-linea-fuerte text-sm font-bold text-oxido">
          Restaurar al inicio
        </button>
      )}

      <div className="mt-auto space-y-2">
        <label className="relative z-10 block text-xs text-tinta-suave">
          Estado
          <select value={p.estado} onChange={(e) => (e.target.value === RECHAZADO ? alRechazar(p.id) : acciones.cambiarEstado(p, e.target.value))} className="mt-1 block w-full bg-papel border border-linea-fuerte px-2 rounded-xl text-tinta font-semibold">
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
            className="flex-1 whitespace-nowrap"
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
    <article className="rounded-2xl bg-superficie border border-linea shadow-suave p-4 sm:p-5 space-y-4">
      <div>
        <h3 className="titulo text-2xl break-words">{a.cliente}</h3>
        <p className="text-tinta break-words">{a.descripcion}</p>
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
      <p className="mb-5 text-tinta-suave text-sm flex flex-wrap items-baseline gap-x-5 gap-y-1 tabular-nums">
        <span><strong className="text-4xl font-medium text-tinta mr-1.5">{totalPedidosActivos}</strong>en curso</span>
        {atrasados > 0 && <span className="text-peligro"><strong className="text-4xl font-medium mr-1.5">{atrasados}</strong>{atrasados === 1 ? 'atrasado' : 'atrasados'}</span>}
        <span>Cobrado este mes <strong className="text-exito text-base">{formatearMoneda(cobradoDelMes)}</strong></span>
      </p>

      <div className="flex gap-2 mb-3">
        <div className="relative flex-1 min-w-0">
          <Search aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta-suave pointer-events-none" />
          <input
            type="search"
            placeholder="Clienta, prenda o número"
            aria-label="Buscar pedidos"
            value={busqueda}
            onChange={(e) => setFiltro('busquedaPedidos', e.target.value)}
            className="w-full bg-superficie border border-linea-fuerte py-2.5 pl-10 pr-3 rounded-xl"
          />
        </div>
        <button onClick={() => ir('nuevo-pedido')} className="hidden sm:flex items-center gap-1.5 bg-rosa text-sobre-rosa px-4 rounded-full font-bold text-sm whitespace-nowrap">
          <Plus aria-hidden="true" size={18} /> Nuevo pedido
        </button>
      </div>

      <div role="group" aria-label="Filtrar por estado" className="scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 flex md:flex-wrap gap-2 overflow-x-auto py-1 mb-4">
        {ESTADOS_FILTRO.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFiltro('estado', value)}
            aria-pressed={filtroEstado === value}
            className={`shrink-0 text-sm px-4 rounded-full border font-semibold whitespace-nowrap ${filtroEstado === value ? 'bg-tinta text-papel border-tinta' : 'text-tinta border-linea-fuerte hover:border-oxido'}`}
          >
            {label}
            {value === 'ARREGLOS' && arreglosActivos.length > 0 && <span className="ml-1.5 tabular-nums">{arreglosActivos.length}</span>}
          </button>
        ))}
      </div>

      {filtroEstado === 'ARREGLOS' ? (
        <div className="grid gap-3 md:grid-cols-2 items-start">
          {arreglosActivos.length === 0
            ? <p className="col-span-full text-tinta-suave text-center py-12">No hay arreglos activos.</p>
            : arreglosActivos.map((a) => <TarjetaArreglo key={a.id} arreglo={a} abrirPago={abrirPago} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {pedidosFiltrados.length === 0
            ? <p className="col-span-full text-tinta-suave text-center py-12">{vacio()}</p>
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
