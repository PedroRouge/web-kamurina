import { ChevronRight, Search, UserPlus } from 'lucide-react';
import { ENTREGADO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { coincideBusqueda, pedidoEsDeCliente } from '../domain/clientes';

const INACTIVOS = [ENTREGADO, PENDIENTE, RECHAZADO];

/** Lista corta: las medidas viven en la ficha. */
export default function ClientesView({ clientes, pedidos, filtros, setFiltro, ir }) {
  const busqueda = filtros.busquedaClientes || '';
  const archivadas = Boolean(filtros.archivadas);
  const lista = clientes
    .filter((c) => Boolean(c.archivado) === archivadas && coincideBusqueda(busqueda, c.nombre, c.telefono))
    .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es'));
  const hayArchivadas = clientes.some((c) => c.archivado);
  const activosDe = (c) => pedidos.filter((p) => !p.ocultoDashboard && !INACTIVOS.includes(p.estado) && pedidoEsDeCliente(p, c)).length;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-3xl">{archivadas ? 'Clientas archivadas' : 'Clientas'}</h2>
        <button onClick={() => ir('nuevo-cliente')} className="hidden sm:flex items-center gap-1.5 bg-rosa text-sobre-rosa px-4 rounded-full font-bold text-sm">
          <UserPlus aria-hidden="true" size={18} /> Nueva clienta
        </button>
      </div>
      <div className="relative mb-2">
        <Search aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta-suave pointer-events-none" />
        <input
          type="search"
          placeholder="Nombre o teléfono"
          aria-label="Buscar clienta"
          value={busqueda}
          className="w-full bg-superficie border border-linea-fuerte py-2.5 pl-10 pr-3 rounded-xl"
          onChange={(e) => setFiltro('busquedaClientes', e.target.value)}
        />
      </div>
      {(hayArchivadas || archivadas) && (
        <button onClick={() => setFiltro('archivadas', !archivadas)} aria-pressed={archivadas} className="text-sm text-tinta-suave underline underline-offset-4">
          {archivadas ? 'Ver clientas activas' : 'Ver archivadas'}
        </button>
      )}
      {lista.length === 0 ? (
        <p className="text-tinta-suave text-center py-12">
          {busqueda ? 'No hay clientas con esa búsqueda.' : archivadas ? 'No hay clientas archivadas.' : 'Todavía no hay clientas.'}
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-dashed divide-linea border-y border-dashed border-linea-fuerte">
          {lista.map((c) => {
            const activos = activosDe(c);
            return (
              <li key={c.id}>
                <button onClick={() => ir('detalle-cliente', { clienteId: c.id })} className="w-full flex items-center gap-3 py-3 text-left hover:bg-superficie">
                  <span className="flex-1 min-w-0">
                    <span className="titulo block text-xl break-words">{c.nombre}</span>
                    <span className="block text-sm text-tinta-suave tabular-nums">{c.telefono}</span>
                  </span>
                  {activos > 0 && <span className="shrink-0 text-sm font-bold text-oxido">{activos} {activos === 1 ? 'pedido' : 'pedidos'}</span>}
                  <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-tinta-suave" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
