import { MEDIDAS_COL_IZQ, MEDIDAS_COL_DER, obtenerMedida } from '../constants/medidas';
import { coincideBusqueda } from '../domain/clientes';

function Medidas({ cliente, nombres }) {
  return (
    <div className="flex flex-col gap-y-1">
      {nombres.map((m) => (
        <div key={m} className="flex items-center justify-between border-b border-stone-800/50 pb-1">
          <span className="text-stone-400 truncate pr-1">{m}</span>
          <span className="font-medium text-stone-200 shrink-0">{obtenerMedida(cliente.medidas, m) || '—'}</span>
        </div>
      ))}
    </div>
  );
}

export default function ClientesView({ clientes, filtros, setFiltro, ir }) {
  const busqueda = filtros.busquedaClientes || '';
  const archivadas = Boolean(filtros.archivadas);
  const lista = clientes.filter((c) => Boolean(c.archivado) === archivadas && coincideBusqueda(busqueda, c.nombre, c.telefono));
  const hayArchivadas = clientes.some((c) => c.archivado);

  return (
    <div>
      <input
        type="search"
        placeholder="Buscar clienta..."
        aria-label="Buscar clienta"
        value={busqueda}
        className="w-full bg-stone-900/50 border border-stone-800 p-4 rounded-2xl mb-4 outline-none"
        onChange={(e) => setFiltro('busquedaClientes', e.target.value)}
      />
      {(hayArchivadas || archivadas) && (
        <button onClick={() => setFiltro('archivadas', !archivadas)} aria-pressed={archivadas} className="tap-target mb-4 text-xs text-stone-400 underline">
          {archivadas ? 'Ver clientas activas' : 'Ver archivadas'}
        </button>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {lista.length === 0 ? (
          <p className="col-span-full text-stone-500 text-center py-10 italic">
            {busqueda ? 'No hay clientas con esa búsqueda.' : archivadas ? 'No hay clientas archivadas.' : 'Todavía no hay clientas.'}
          </p>
        ) : (
          lista.map((c) => (
            <div key={c.id} className="bg-stone-900/40 backdrop-blur-md border border-stone-800 p-6 rounded-3xl">
              <h3 className="text-lg font-semibold">
                <button className="interactive hover:underline text-left" onClick={() => ir('detalle-cliente', { clienteId: c.id })}>{c.nombre}</button>
              </h3>
              <p className="text-stone-400 text-xs mb-4">{c.telefono}</p>
              <div className="mt-3 bg-stone-950/40 p-3 rounded-2xl border border-stone-800/80 grid grid-cols-2 gap-x-4 text-[11px]">
                <Medidas cliente={c} nombres={MEDIDAS_COL_IZQ} />
                <Medidas cliente={c} nombres={MEDIDAS_COL_DER} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
