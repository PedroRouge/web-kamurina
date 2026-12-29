import { useState } from 'react';
import { MEDIDAS_LISTA, obtenerMedida } from '../constants/medidas';
import { medidasExtra } from '../domain/medidas';
import { camposCambiados } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';

const leer = (form) => {
  const fd = new FormData(form);
  return {
    nombre: String(fd.get('nombre') || '').trim(),
    telefono: String(fd.get('telefono') || '').trim(),
    medidas: Object.fromEntries(MEDIDAS_LISTA.map((m) => [m, String(fd.get(m) || '').trim()]))
  };
};

/**
 * Alta y edición de clienta. `alGuardar` recibe los datos completos y, además, solo lo cambiado.
 */
export default function FormCliente({ titulo, cliente, formRef, marcarSucio, alCancelar, alGuardar }) {
  // Valores al abrir: la comparación no se ve afectada si la ficha cambia desde otro dispositivo.
  const [inicial] = useState(() => ({
    nombre: cliente?.nombre || '',
    telefono: cliente?.telefono || '',
    medidas: Object.fromEntries(MEDIDAS_LISTA.map((m) => [m, obtenerMedida(cliente?.medidas, m)]))
  }));
  const extras = medidasExtra(cliente?.medidas);

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const actual = leer(form);
    const datos = camposCambiados({ nombre: inicial.nombre, telefono: inicial.telefono }, { nombre: actual.nombre, telefono: actual.telefono });
    await alGuardar(actual, { datos, medidas: camposCambiados(inicial.medidas, actual.medidas) });
  });

  const campo = 'w-full bg-stone-950 p-3 rounded-xl border border-stone-800 outline-none focus:border-stone-500 text-sm';
  return (
    <form
      ref={formRef}
      onChange={marcarSucio}
      onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }}
      onKeyDown={handleKeyDownEnter}
      className="bg-stone-900/40 p-6 md:p-8 rounded-3xl border border-stone-800 max-w-lg mx-auto"
    >
      <h2 className="text-2xl font-bold mb-6">{titulo}</h2>
      <div className="space-y-3 mb-6">
        <input name="nombre" aria-label="Nombre completo" defaultValue={inicial.nombre} placeholder="Nombre completo" className={campo} required />
        <input name="telefono" aria-label="Teléfono" inputMode="tel" defaultValue={inicial.telefono} placeholder="Teléfono con código de área (solo números)" className={campo} required />
      </div>

      <fieldset className="mb-6">
        <legend className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">Medidas (en cm)</legend>
        <div className="flex flex-col gap-2">
          {MEDIDAS_LISTA.map((m) => (
            <label key={m} className="flex items-center justify-between gap-3 bg-stone-950/60 p-2.5 rounded-xl border border-stone-800">
              <span className="text-xs text-stone-300 font-medium">{m}</span>
              <input name={m} inputMode="decimal" defaultValue={inicial.medidas[m]} placeholder="—" className="w-28 bg-stone-900 p-2 rounded-lg border border-stone-800 outline-none focus:border-stone-500 text-xs text-white text-right" />
            </label>
          ))}
        </div>
        {extras.length > 0 && (
          <p className="text-[11px] text-stone-400 mt-3">
            Otras medidas guardadas (se conservan): {extras.map(([n, v]) => `${n}: ${v}`).join(' · ')}
          </p>
        )}
      </fieldset>

      <div className="flex gap-3">
        <button type="button" onClick={alCancelar} className="flex-1 bg-stone-800 text-white py-3 rounded-xl font-bold text-sm hover:bg-stone-700">Cancelar</button>
        <button type="submit" disabled={ocupado} className="flex-1 bg-white text-stone-950 py-3 rounded-xl font-bold text-sm hover:bg-stone-200 disabled:opacity-50">
          {ocupado ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
