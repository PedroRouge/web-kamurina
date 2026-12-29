import { useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import { parseNumero } from '../domain/numeros';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

export default function NuevoAvioView({ acciones, ir, conEspera, mostrarToast }) {
  const [preview, setPreview] = useState(null);
  const [id] = useState(() => crypto.randomUUID());

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const fd = Object.fromEntries(new FormData(form));
    if (fd.precio.trim() && Number.isNaN(parseNumero(fd.precio, NaN))) return mostrarToast('El precio no es un número válido.');
    const ok = await conEspera(() => acciones.crear({ id, nombre: fd.nombre, tipo: fd.tipo, centimetros: fd.centimetros, cantidad: fd.cantidad, precio: fd.precio }, fd.fotoArchivo));
    if (ok) ir('catalogo-avios');
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter} className="max-w-lg mx-auto">
      <h2 className="text-3xl mb-6">Nuevo avío</h2>
      <label className="block text-xs text-tinta-suave mb-4">Nombre
        <input name="nombre" aria-label="Nombre" className="campo mt-1" required />
      </label>
       
      <label className="block text-xs text-tinta-suave mb-4">Tipo (opcional)
        <select name="tipo" aria-label="Tipo" className="campo mt-1">
        <option value="">Sin especificar</option>
        <option value="Fijo">Fijo</option>
        <option value="Desmontable">Desmontable</option>
        <option value="Por metro">Por metro</option>
        <option value="Ballena">Ballena</option>
        <option value="Botón">Botón</option>
        <option value="Bies">Bies</option>
        <option value="Elastico">Elastico</option>
        <option value="Cintas">Cintas</option>
        <option value="Hilos">Hilos</option>
        <option value="Agujas">Agujas</option>
        <option value="Abrojo">Abrojo</option>
      </select>
      </label>

      <label className="block text-xs text-tinta-suave mb-4">Centímetros (opcional)
        <input name="centimetros" aria-label="Centímetros" type="number" min="0" className="campo mt-1" />
      </label>
      <label className="block text-xs text-tinta-suave mb-4">Cantidad (opcional)
        <input name="cantidad" aria-label="Cantidad" type="number" min="0" className="campo mt-1" />
      </label>
      <label className="block text-xs text-tinta-suave mb-4">Precio ($)
        <CampoDinero name="precio" aria-label="Precio" placeholder="0" className="campo mt-1" />
      </label>
       
      <div className="mb-4">
        <label className="block text-xs text-tinta-suave mb-1">Foto del avío (opcional)</label>
        <input
          aria-label="Foto"
          name="fotoArchivo"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) setPreview(URL.createObjectURL(file));
            else setPreview(null);
          }}
          className="campo"
        />
        {preview && (
          <div className="mt-3 flex items-center gap-3">
            <img src={preview} alt="Vista previa" className="w-20 h-20 object-contain rounded-xl border border-linea-fuerte bg-papel" />
            <span className="text-xs text-tinta-suave">Vista previa</span>
          </div>
        )}
      </div>

      <button type="submit" disabled={ocupado} className="w-full mt-6 bg-rosa text-sobre-rosa py-3 rounded-full font-bold disabled:opacity-50">
        {ocupado ? 'Guardando...' : 'Guardar avío'}
      </button>
    </form>
  );
}
