import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { coincideBusqueda } from '../domain/clientes';

export const NUEVA = '__nueva__';
const MAXIMO = 6;

/** Buscador de clientas (sin tildes, por nombre o teléfono) con alta en el mismo formulario. */
export default function SelectorClienta({ clientes, inicial = '' }) {
  const [elegida, setElegida] = useState(inicial);
  const [busqueda, setBusqueda] = useState('');
  const cliente = clientes.find((c) => c.id === elegida);
  const coincidencias = clientes
    .filter((c) => !c.archivado && coincideBusqueda(busqueda, c.nombre, c.telefono))
    .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es'));
  const soloNumeros = /^[\d\s+-]+$/.test(busqueda);

  return (
    <fieldset className="min-w-0">
      <legend className="text-xs text-tinta-suave mb-1">Clienta</legend>
      <input type="hidden" name="clienteId" value={elegida} />

      {elegida ? (
        <div className="flex items-center justify-between gap-3 bg-papel border border-oxido/60 rounded-xl pl-3 pr-1 py-1">
          <span className="min-w-0 font-bold break-words">{elegida === NUEVA ? 'Clienta nueva' : cliente?.nombre}</span>
          <button type="button" onClick={() => setElegida('')} className="shrink-0 px-3 text-sm text-oxido underline underline-offset-4">Cambiar</button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta-suave pointer-events-none" />
            <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar clienta" placeholder="Buscar por nombre o teléfono" autoComplete="off" className="campo" style={{ paddingLeft: '2.5rem' }} />
          </div>
          <ul className="mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-linea divide-y divide-linea">
            {coincidencias.slice(0, MAXIMO).map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setElegida(c.id)} className="w-full flex justify-between items-center gap-3 px-3 py-2 text-left hover:bg-rosa-claro">
                  <span className="min-w-0 break-words">{c.nombre}</span>
                  <span className="shrink-0 text-xs text-tinta-suave tabular-nums">{c.telefono}</span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setElegida(NUEVA)} className="w-full flex items-center gap-2 px-3 py-2 text-left font-bold text-oxido hover:bg-rosa-claro">
                <UserPlus aria-hidden="true" size={18} /> Clienta nueva
              </button>
            </li>
          </ul>
          <p role="status" className="text-xs text-tinta-suave mt-1">
            {coincidencias.length === 0 ? 'No hay clientas con esa búsqueda.' : coincidencias.length > MAXIMO ? `Hay ${coincidencias.length - MAXIMO} más: seguí escribiendo.` : ''}
          </p>
        </>
      )}

      {elegida === NUEVA && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          <label className="block text-xs text-tinta-suave">Nombre de la clienta
            <input name="nuevoNombre" aria-label="Nombre de la clienta" defaultValue={soloNumeros ? '' : busqueda} className="campo mt-1" autoComplete="off" required />
          </label>
          <label className="block text-xs text-tinta-suave">Teléfono con código de área
            <input name="nuevoTelefono" aria-label="Teléfono de la clienta" type="tel" inputMode="tel" defaultValue={soloNumeros ? busqueda.replace(/\D/g, '') : ''} className="campo mt-1" autoComplete="off" required />
          </label>
        </div>
      )}
    </fieldset>
  );
}
