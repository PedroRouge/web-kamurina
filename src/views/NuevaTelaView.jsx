import { useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import { parseNumero } from '../domain/numeros';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

export default function NuevaTelaView({ acciones, ir, conEspera, mostrarToast }) {
  const [preview, setPreview] = useState(null);
  const [id] = useState(() => crypto.randomUUID());

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const fd = Object.fromEntries(new FormData(form));
    if (fd.precio.trim() && Number.isNaN(parseNumero(fd.precio, NaN))) return mostrarToast('El precio no es un número válido.');
    const ok = await conEspera(() => acciones.crear({ id, nombre: fd.nombre, descripcion: fd.desc, uso: fd.uso, stock: fd.stock, precio: fd.precio }, fd.fotoArchivo));
    if (ok) ir('catalogo');
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter} className="bg-stone-900/40 p-6 md:p-8 rounded-3xl border border-stone-800 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Nueva Tela</h2>
      <input name="nombre" placeholder="Nombre" className="w-full bg-stone-950 p-3 rounded-xl mb-4 border border-stone-800 outline-none" required />
      <input name="desc" placeholder="Descripción" className="w-full bg-stone-950 p-3 rounded-xl mb-4 border border-stone-800 outline-none" />
      <input name="uso" placeholder="Uso" className="w-full bg-stone-950 p-3 rounded-xl mb-4 border border-stone-800 outline-none" />
      <input name="stock" placeholder="Stock" className="w-full bg-stone-950 p-3 rounded-xl mb-4 border border-stone-800 outline-none" />
      <CampoDinero name="precio" aria-label="Precio" placeholder="Precio por metro ($)" className="w-full bg-stone-950 p-3 rounded-xl mb-4 border border-stone-800 outline-none" />
       
      <div className="mb-4">
        <label className="block text-xs text-stone-400 mb-1">Foto de la Tela (Opcional)</label>
        <input
          name="fotoArchivo"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) setPreview(URL.createObjectURL(file));
            else setPreview(null);
          }}
          className="w-full bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-xs text-stone-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-stone-800 file:text-white hover:file:bg-stone-700 cursor-pointer"
        />
        {preview && (
          <div className="mt-3 flex items-center gap-3">
            <img src={preview} alt="Vista previa" className="w-20 h-20 object-contain rounded-xl border border-stone-700 bg-stone-950/60" />
            <span className="text-xs text-stone-400">Vista previa</span>
          </div>
        )}
      </div>

      <button type="submit" disabled={ocupado} className="w-full mt-6 bg-white text-stone-950 py-3 rounded-xl font-bold">
        {ocupado ? 'Guardando...' : 'Guardar Tela'}
      </button>
    </form>
  );
}
