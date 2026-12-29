import { useEffect, useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import { METODOS_PAGO } from '../constants/estados';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

const CAMPO = 'w-full bg-stone-950 p-3 rounded-xl border border-stone-800 outline-none text-sm text-white';
const NUEVA = '__nueva__';

export default function NuevoPedidoView({ clientes, telas, clienteId = '', volver, ir, crear, conEspera }) {
  // Ids fijos mientras el formulario está abierto: reintentar no duplica pedido, clienta ni seña.
  const [ids] = useState(() => ({ id: crypto.randomUUID(), pagoId: crypto.randomUUID(), clienteNuevoId: crypto.randomUUID() }));
  const [elegida, setElegida] = useState(clienteId);
  const [preview, setPreview] = useState(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const datos = Object.fromEntries(new FormData(form));
    const ok = await conEspera(() => crear({
      ...datos,
      ...ids,
      archivo: datos.fotoArchivo,
      clienteNuevo: datos.clienteId === NUEVA ? { nombre: datos.nuevoNombre, telefono: datos.nuevoTelefono } : null
    }));
    if (ok) ir('dashboard');
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter} className="bg-stone-900/40 p-6 md:p-8 rounded-3xl border border-stone-800 max-w-lg mx-auto w-full space-y-4">
      <h2 className="text-2xl font-bold">Crear Nuevo Pedido</h2>

      <label className="block text-xs text-stone-400">Clienta
        <select name="clienteId" value={elegida} onChange={(e) => setElegida(e.target.value)} className={`${CAMPO} mt-1`} required>
          <option value="">Seleccionar clienta</option>
          <option value={NUEVA}>+ Clienta nueva</option>
          {clientes.filter((c) => !c.archivado).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      {elegida === NUEVA && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input name="nuevoNombre" aria-label="Nombre de la clienta" placeholder="Nombre" className={CAMPO} required />
          <input name="nuevoTelefono" aria-label="Teléfono de la clienta" inputMode="tel" placeholder="Teléfono (3435...)" className={CAMPO} required />
        </div>
      )}

      <input name="prenda" aria-label="Prenda" placeholder="Prenda" className={CAMPO} required />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs text-stone-400">Precio ($, opcional)
          <CampoDinero name="precio" placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="block text-xs text-stone-400">Seña ($, opcional)
          <CampoDinero name="sena" placeholder="0" className={`${CAMPO} mt-1`} />
        </label>
        <label className="block text-xs text-stone-400">Método de la seña
          <select name="metodo" className={`${CAMPO} mt-1`}>
            {METODOS_PAGO.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="block text-xs text-stone-400">Fecha de entrega
          <input name="entrega" type="date" className={`${CAMPO} mt-1`} />
        </label>
      </div>

      <label className="block text-xs text-stone-400">Notas adicionales (opcional)
        <textarea name="descripcionDetalle" rows="3" placeholder="Notas internas, detalles de confección..." className={`${CAMPO} mt-1 resize-none`} />
      </label>
      <select name="tela" aria-label="Tela" className={CAMPO}>
        <option value="">Seleccionar tela (opcional)</option>
        {telas.map((t) => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
      </select>
      <label className="block text-xs text-stone-400">Foto del pedido (opcional)
        <input
          name="fotoArchivo"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const archivo = e.target.files[0];
            setPreview(archivo ? URL.createObjectURL(archivo) : null);
          }}
          className="w-full mt-1 bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-xs text-stone-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-stone-800 file:text-white cursor-pointer"
        />
      </label>
      {preview && <img src={preview} alt="Vista previa" className="w-20 h-20 object-contain rounded-xl border border-stone-700 bg-stone-950/60" />}

      <div className="flex gap-3">
        <button type="button" onClick={volver} className="w-full bg-stone-800 text-white py-3 rounded-xl font-bold hover:bg-stone-700">Cancelar</button>
        <button type="submit" disabled={ocupado} className="w-full bg-white text-stone-950 py-3 rounded-xl font-bold disabled:opacity-50">
          {ocupado ? 'Guardando...' : 'Crear Pedido'}
        </button>
      </div>
    </form>
  );
}
