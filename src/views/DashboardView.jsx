import WhatsAppBoton from '../components/WhatsAppBoton';
import IconoWhatsApp from '../components/IconoWhatsApp';
import { CONFECCION, ELIGIENDO, EN_CAMINO, ENTREGADO, ESTADOS, LISTO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { coincideBusqueda, pedidoEsDeCliente } from '../domain/clientes';
import { formatearMoneda, parseNumero } from '../domain/numeros';
import { estaPagado, saldo, totalPagado } from '../domain/pagos';
import { fotosDe, numeroVisible, ordenarPorUrgencia } from '../domain/pedidos';

const ESTADOS_FILTRO = [
  { label: 'Todos', value: 'TODOS' },
  { label: 'Eligiendo telas', value: ELIGIENDO },
  { label: 'En confección', value: CONFECCION },
  { label: 'Listo para retirar', value: LISTO },
  { label: 'En camino', value: EN_CAMINO },
  { label: 'Entregado', value: ENTREGADO },
  { label: 'Rechazados', value: RECHAZADO },
  { label: '📦 Archivados / Ocultos', value: 'ARCHIVADOS' },
  { label: '✂️ Arreglos', value: 'ARREGLOS' },
];

export default function DashboardView({
  totalPedidosActivos,
  cobradoDelMes,
  pendientes,
  ir,
  filtros,
  setFiltro,
  pedidos,
  clientes,
  arreglos,
  acciones,
  abrirPago,
  pedirConfirmacion,
  setFotoAmpliada,
  onNuevoArreglo,
}) {
  const filtroEstado = filtros.estado || 'TODOS';
  const busqueda = filtros.busquedaPedidos || '';
  const arreglosActivos = arreglos.filter(a => a.estado === 'activo');

  const pedidosFiltrados = ordenarPorUrgencia(pedidos).filter(p => {
    if (p.estado === PENDIENTE) return false;
    if (!coincideBusqueda(busqueda, p.cliente, p.prenda, p.id, p.numero)) return false;
    if (filtroEstado === 'ARCHIVADOS') return Boolean(p.ocultoDashboard);
    if (p.ocultoDashboard) return false;
    if (filtroEstado === 'TODOS') return p.estado !== RECHAZADO;
    return p.estado === filtroEstado;
  });
  const abrir = (p) => ir('detalle-pedido', { pedidoId: p.id });

  return (
    <div>
      {arreglosActivos.length > 0 && (
        <div className="w-full mb-4 bg-stone-900/60 border border-stone-700 px-4 py-3 rounded-2xl flex items-center justify-between gap-3">
          <button type="button" onClick={() => ir('arreglos')} className="flex items-center gap-3 min-w-0 flex-1 text-left">
            <span className="text-lg flex-shrink-0">✂️</span>
            <span className="min-w-0">
              <span className="block text-xs text-stone-400 uppercase tracking-wider">Arreglos activos</span>
              <span className="block text-white font-bold text-sm">{arreglosActivos.length} pendiente{arreglosActivos.length !== 1 ? 's' : ''}</span>
            </span>
          </button>
          <button type="button" onClick={onNuevoArreglo} className="text-xs bg-stone-800 border border-stone-700 text-stone-300 px-3 py-1.5 rounded-xl hover:bg-stone-700 whitespace-nowrap">
            + Nuevo
          </button>
        </div>
      )}

      {(
        <div className="hidden md:grid grid-cols-3 gap-4 mb-6">
          <div className="bg-stone-900/60 border border-stone-800 p-5 rounded-3xl flex items-center justify-between backdrop-blur-md">
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Pedidos Activos</p>
              <h3 className="text-2xl font-bold text-white">{totalPedidosActivos}</h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-stone-800 flex items-center justify-center text-stone-300 font-bold">📦</div>
          </div>
          <div className="bg-stone-900/60 border border-stone-800 p-5 rounded-3xl flex items-center justify-between backdrop-blur-md">
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Cobrado este mes</p>
              <h3 className="text-2xl font-bold text-emerald-400">{formatearMoneda(cobradoDelMes)}</h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-emerald-950/50 border border-emerald-900/40 flex items-center justify-center text-emerald-300 font-bold">💰</div>
          </div>
          <button
            type="button"
            onClick={() => ir('solicitudes')}
            className="bg-stone-900/60 border border-amber-900/40 p-5 rounded-3xl flex items-center justify-between backdrop-blur-md cursor-pointer hover:border-amber-700 transition-colors text-left"
          >
            <div>
              <p className="text-xs text-amber-400 uppercase tracking-wider mb-1">Solicitudes Pendientes</p>
              <h3 className="text-2xl font-bold text-amber-300">{pendientes}</h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-amber-950/60 border border-amber-900/50 flex items-center justify-center text-amber-300 font-bold">🔔</div>
          </button>
        </div>
      )}

      <div className="mb-5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <input 
          type="text" 
          placeholder="Buscar por clienta, prenda o número..."
          aria-label="Buscar pedidos"
          value={busqueda}
          onChange={(e) => setFiltro('busquedaPedidos', e.target.value)}
          className="flex-1 bg-stone-900/50 border border-stone-800 p-3.5 rounded-2xl outline-none text-sm text-white backdrop-blur-md" 
        />
        <button 
          onClick={() => ir('nuevo-pedido')}
          className="bg-white text-stone-950 px-5 py-3.5 rounded-2xl font-bold text-sm whitespace-nowrap hover:bg-stone-200 transition-colors"
        >
          + Crear Pedido
        </button>
      </div>

      {/* Chips de filtrado por estado */}
      {(
        <div className="flex gap-2 flex-wrap mb-6">
          {ESTADOS_FILTRO.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFiltro('estado', value)}
              aria-pressed={filtroEstado === value}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all whitespace-nowrap ${
                filtroEstado === value
                  ? 'bg-white text-stone-950 border-white font-bold'
                  : 'bg-stone-900/60 text-stone-400 border-stone-700 hover:border-stone-500 hover:text-stone-200'
              }`}
            >
              {label}
              {value === 'ARREGLOS' && arreglosActivos.length > 0 && (
                <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  filtroEstado === 'ARREGLOS' ? 'bg-stone-200 text-stone-800' : 'bg-stone-700 text-stone-300'
                }`}>
                  {arreglosActivos.length}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Vista de arreglos activos */}
      {filtroEstado === 'ARREGLOS' ? (
        <div className="space-y-3">
          {arreglosActivos.length === 0 ? (
            <p className="text-stone-500 text-center py-10 italic">No hay arreglos activos.</p>
          ) : (
            arreglosActivos.map(a => {
              const totalAbonado = totalPagado(a);
              const pendiente = saldo(a);
              const pagado = estaPagado(a);
              return (
                <div key={a.id} className="bg-stone-900/40 backdrop-blur-md border border-stone-800 p-5 rounded-3xl">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-white">{a.cliente}</p>
                      <p className="text-sm text-stone-400 mt-0.5">{a.descripcion}</p>
                    </div>
                    <span className={`text-[10px] uppercase px-2 py-1 rounded font-semibold ${
                      pagado ? 'bg-emerald-900 text-emerald-300' : 'bg-stone-800 text-stone-300'
                    }`}>
                      {pagado ? 'Pagado' : 'Pendiente de pago'}
                    </span>
                  </div>
                  <div className="mb-3">
                    <p className="text-xl font-bold">{formatearMoneda(a.precio)}</p>
                    {totalAbonado > 0 && !pagado && (
                      <p className="text-xs text-amber-400">Abonado: {formatearMoneda(totalAbonado)} · Saldo: {formatearMoneda(pendiente)}</p>
                    )}
                  </div>
                  {!pagado && parseNumero(a.precio) > 0 && (
                    <button
                      onClick={() => abrirPago('arreglos', a.id)}
                      className="w-full bg-stone-800 hover:bg-stone-700 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-stone-700"
                    >
                      💳 Registrar Pago
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
          {pedidosFiltrados.length === 0 ? (
            <p className="col-span-full text-stone-500 text-center py-10 italic">
              {filtroEstado === 'ARCHIVADOS' ? 'No hay pedidos ocultos o archivados.' : 'No hay pedidos con ese estado.'}
            </p>
          ) : (
            pedidosFiltrados.map(p => {
            const gananciaPedido = p.precio > 0 ? parseNumero(p.precio) - parseNumero(p.gastos) : 0;
            const esRechazado = p.estado === RECHAZADO;
            const pagado = estaPagado(p);
            const fotos = fotosDe(p);
            const telefono = p.telefono || clientes.find(c => pedidoEsDeCliente(p, c))?.telefono;
            return (
              <div
                key={p.id}
                onClick={() => abrir(p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && abrir(p)}
                className={`interactive bg-stone-900/40 backdrop-blur-md border p-6 rounded-3xl relative cursor-pointer transition-colors flex flex-col h-full ${esRechazado ? 'border-red-900/60 bg-red-950/10' : 'border-stone-800 hover:border-stone-600'}`}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    pedirConfirmacion({
                      text: `¿Qué querés hacer con el pedido "${p.prenda}" (${numeroVisible(p)})?`,
                      buttons: [
                        { text: 'Solo quitar del Dashboard (queda en el historial)', action: () => acciones.ocultar(p.id), style: 'bg-stone-800 text-white hover:bg-stone-700 text-xs' },
                        { text: totalPagado(p) > 0 ? `Eliminar definitivamente (tiene ${formatearMoneda(totalPagado(p))} cobrados)` : 'Eliminar definitivamente', action: () => acciones.borrar(p.id), style: 'bg-red-950/40 text-red-400 border border-red-900/50 text-xs' }
                      ]
                    });
                  }}
                  className="tap-target absolute top-4 right-4 text-stone-600 hover:text-red-400 text-xs p-1"
                  aria-label="Opciones de eliminación o archivo"
                >
                  ✕
                </button>

                <div className="flex justify-between items-center gap-3 mb-3 pr-10">
                  <span className="text-[10px] uppercase tracking-widest text-stone-500 break-all">{numeroVisible(p)}</span>
                </div>

                <div className="mb-4">
                  <span className={`inline-block text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md font-semibold ${
                    esRechazado ? 'bg-red-950 text-red-400 border border-red-900/50' : (pagado ? 'bg-emerald-900 text-emerald-300' : 'bg-stone-800 text-stone-300')
                  }`}>
                    {esRechazado ? 'Rechazado' : (pagado ? 'Pagado' : 'Pendiente de Pago')}
                  </span>
                </div>

                <h3 className="text-lg font-semibold">{p.cliente}</h3>
                <p className="text-stone-400 text-sm mb-2">{p.prenda} {p.tela && `(${p.tela})`}</p>

                {p.ocultoDashboard && (
                  <div className="mb-3 flex items-center justify-between bg-stone-950/80 border border-amber-900/40 px-3 py-2 rounded-xl text-xs">
                    <span className="text-amber-300">📦 Archivado del Dashboard</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        acciones.restaurar(p.id);
                      }}
                      className="bg-white text-stone-950 font-bold px-2.5 py-1 rounded-lg text-[11px] hover:bg-stone-200 transition-colors"
                    >
                      Restaurar
                    </button>
                  </div>
                )}

                <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="mb-2">
                  <label className="flex items-center justify-between gap-2 bg-stone-950/40 border border-stone-800/80 px-3 py-2 rounded-xl text-xs">
                    <span className="text-stone-300">Estado:</span>
                    <select
                      value={p.estado}
                      onChange={(e) => acciones.cambiarEstado(p, e.target.value)}
                      className="min-w-0 bg-stone-950 border border-stone-700 px-2 py-1 rounded-lg text-xs text-white font-bold outline-none cursor-pointer"
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </label>
                </div>

                {p.descripcionDetalle && (
                  <p className="text-xs text-stone-400 mb-2 line-clamp-2">
                    <strong className="text-stone-300">Detalles:</strong> {p.descripcionDetalle}
                  </p>
                )}

                {esRechazado && p.motivoRechazo && (
                  <div className="bg-red-950/40 border border-red-900/50 p-3 rounded-2xl mb-3 text-xs text-red-200">
                    <strong className="text-red-400 block mb-0.5">⚠️ Solicitud Rechazada:</strong>
                    {p.motivoRechazo}
                  </div>
                )}

                {fotos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                    {fotos.map((img) => (
                      <button type="button" key={img} className="flex-shrink-0" onClick={(e) => { e.stopPropagation(); setFotoAmpliada(img); }}>
                        <img src={img} alt="Foto del pedido" className="w-16 h-16 object-contain bg-stone-950/60 rounded-xl mb-1 border border-stone-800 hover:opacity-80" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto mb-4">
                  <p className="text-xl font-bold">{p.precio > 0 ? formatearMoneda(p.precio) : 'Presupuesto a confirmar'}</p>
                  {p.precio > 0 && (
                    <p className="text-xs text-emerald-400 font-medium">Ganancia: {formatearMoneda(gananciaPedido)}</p>
                  )}
                </div>

                {p.precio > 0 && !pagado && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      abrirPago('pedidos', p.id);
                    }}
                    className="tap-target mb-3 w-full bg-stone-800 hover:bg-stone-700 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-stone-700"
                  >
                    💳 Registrar Pago
                  </button>
                )}

                <WhatsAppBoton
                  telefono={telefono}
                  mensaje={`Hola ${p.cliente}, te escribo desde Atelier Kamurina por tu pedido de ${p.prenda} para coordinar detalles y fotos.`}
                >
                  <IconoWhatsApp /> Coordinar por WhatsApp
                </WhatsAppBoton>
              </div>
            );
          })
        )}
        </div>
      )}
    </div>
  );
}
