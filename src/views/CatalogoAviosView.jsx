import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import CampoDinero from '../components/CampoDinero';
import { formatearMoneda, valorDineroInicial } from '../domain/numeros';
import { camposCambiados } from '../domain/pedidos';
import { coincideBusqueda } from '../domain/clientes';
import { errorDeCatalogo } from '../domain/catalogo';

const TIPOS_AVIO = ['Fijo', 'Desmontable', 'Por metro', 'Ballena', 'Botón', 'Bies', 'Elastico', 'Cintas', 'Hilos', 'Agujas', 'Abrojo'];

function AvioCard({ a, onBorrar, acciones }) {
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const valores = () => ({
    nombre: a.nombre || '',
    tipo: a.tipo || '',
    centimetros: a.centimetros || '',
    cantidad: a.cantidad || '',
    precio: valorDineroInicial(a.precio),
  });
  const [inicial, setInicial] = useState(valores);
  const [form, setForm] = useState(inicial);
  const [preview, setPreview] = useState(null);
  const [archivoFoto, setArchivoFoto] = useState(null);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const abrirEdicion = () => {
    const actuales = valores();
    setInicial(actuales);
    setForm(actuales);
    setError('');
    setEditando(true);
  };
  const cerrarEdicion = () => {
    setEditando(false);
    setPreview(null);
    setArchivoFoto(null);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    const invalido = errorDeCatalogo(form);
    setError(invalido);
    if (invalido) return;
    setGuardando(true);
    const limpio = { ...form, nombre: form.nombre.trim() };
    const cambios = camposCambiados(inicial, limpio);
    const sinCambios = !Object.keys(cambios).length && !archivoFoto;
    if (sinCambios || await acciones.editar(a.id, cambios, archivoFoto)) cerrarEdicion();
    setGuardando(false);
  };

  return (
    <div className="min-w-0 bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden flex flex-col">
      {a.foto && !editando && (
        <img src={a.foto} alt={a.nombre} className="w-full h-36 object-cover" />
      )}

      {!editando ? (
        /* ── VISTA ── */
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-bold text-white leading-tight">{a.nombre}</h3>
            <button
              onClick={onBorrar}
              className="shrink-0 -mt-2 -mr-2 flex items-center justify-center text-stone-400 hover:text-tiza"
              aria-label={`Eliminar ${a.nombre}`}
            ><Trash2 aria-hidden="true" size={16} /></button>
          </div>

          {a.tipo && <p className="text-xs text-stone-400 mb-1">Tipo: {a.tipo}{a.centimetros ? ` · ${a.centimetros} cm` : ''}</p>}

          <div className="mt-auto flex items-center justify-between pt-3 border-t border-stone-800/60">
            <div className="space-y-0.5">
              <p className="text-xs text-stone-400">Cant: <span className="text-stone-300 font-medium">{a.cantidad || '—'}</span></p>
              <p className="text-xs text-stone-400">
                Precio: <span className={`font-semibold ${a.precio > 0 ? 'text-salvia' : 'text-stone-400'}`}>
                  {a.precio > 0 ? formatearMoneda(a.precio) : '—'}
                </span>
              </p>
            </div>
            <button
              onClick={abrirEdicion}
              className="shrink-0 text-sm font-semibold px-3 rounded-xl border border-stone-700 text-stone-200 hover:border-stone-500"
            >
              Editar
            </button>
          </div>
        </div>
      ) : (
        /* ── EDICIÓN INLINE ── */
        <form onSubmit={handleGuardar} className="p-4 space-y-3">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1">Editando avío</p>

          <label className="block text-xs text-stone-400">Nombre
            <input name="nombre" aria-label="Nombre" value={form.nombre} onChange={handleChange} required className="campo mt-1" />
          </label>

          <label className="block text-xs text-stone-400">Tipo (opcional)
            <select name="tipo" aria-label="Tipo" value={form.tipo} onChange={handleChange} className="campo mt-1">
              <option value="">Sin especificar</option>
              {TIPOS_AVIO.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-stone-400 block mb-1">Centímetros</label>
              <input
                name="centimetros"
                aria-label="Centímetros"
                type="number"
                min="0"
                value={form.centimetros}
                onChange={handleChange}
                placeholder="—"
                className="campo"
              />
            </div>
            <div>
              <label className="text-xs text-stone-400 block mb-1">Cantidad</label>
              <input
                name="cantidad"
                aria-label="Cantidad"
                type="number"
                min="0"
                value={form.cantidad}
                onChange={handleChange}
                placeholder="—"
                className="campo"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">Precio ($)</label>
            <CampoDinero
              name="precio"
              aria-label="Precio"
              value={form.precio}
              onChange={handleChange}
              placeholder="0"
              className="campo"
            />
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">Foto (opcional)</label>
            <input
              type="file"
              aria-label="Foto"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files[0];
                setArchivoFoto(f || null);
                setPreview(f ? URL.createObjectURL(f) : null);
              }}
              className="campo"
            />
            {(preview || a.foto) && (
              <img
                src={preview || a.foto}
                alt="preview"
                className="mt-2 w-full h-24 object-cover rounded-xl border border-stone-800"
              />
            )}
          </div>

          {error && <p role="alert" className="text-tiza text-sm">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={guardando}
              className="flex-1 bg-cinta text-stone-950 font-bold py-2 rounded-xl text-sm hover:bg-stone-200 transition-colors disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={cerrarEdicion}
              className="px-4 py-3 rounded-xl text-sm text-stone-400 border border-stone-700 hover:text-white hover:border-stone-500 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CatalogoAviosView({ avios, filtros, setFiltro, acciones, onBorrar, ir }) {
  const busqueda = filtros.busquedaAvios || '';
  const lista = avios.filter((a) => coincideBusqueda(busqueda, a.nombre, a.tipo, a.precio));

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-3xl">Avíos</h2>
        <button onClick={() => ir('nuevo-avio')} className="flex items-center gap-1.5 bg-stone-100 text-stone-950 px-4 rounded-xl font-bold text-sm">
          <Plus aria-hidden="true" size={18} /> Nuevo avío
        </button>
      </div>
      <input
        type="search"
        placeholder="Buscar avío por nombre, tipo o precio..."
        aria-label="Buscar avío"
        className="campo mb-4"
        value={busqueda}
        onChange={(e) => setFiltro('busquedaAvios', e.target.value)}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {lista.length === 0 ? (
          <p className="col-span-full text-stone-400 text-center py-10 italic">{busqueda ? 'No se encontraron avíos con esa búsqueda.' : 'Todavía no hay avíos.'}</p>
        ) : (
          lista.map((a) => <AvioCard key={a.id} a={a} onBorrar={() => onBorrar(a)} acciones={acciones} />)
        )}
      </div>
    </div>
  );
}
