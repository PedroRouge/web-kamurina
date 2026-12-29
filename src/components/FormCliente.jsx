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

  const campo = 'campo';
  return (
    <form
      ref={formRef}
      onChange={marcarSucio}
      onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }}
      onKeyDown={handleKeyDownEnter}
      className="max-w-lg mx-auto"
    >
      <h2 className="text-3xl mb-6">{titulo}</h2>
      <div className="space-y-3 mb-6">
        <label className="block text-xs text-tinta-suave">Nombre completo
          <input name="nombre" aria-label="Nombre completo" defaultValue={inicial.nombre} className={`${campo} mt-1`} required />
        </label>
        <label className="block text-xs text-tinta-suave">Teléfono con código de área (solo números)
          <input name="telefono" aria-label="Teléfono" inputMode="tel" defaultValue={inicial.telefono} className={`${campo} mt-1`} required />
        </label>
      </div>

      <fieldset className="mb-6">
        <legend className="titulo text-xl block mb-2">Medidas (cm)</legend>
        <div className="flex flex-col gap-2">
          {MEDIDAS_LISTA.map((m) => (
            <label key={m} className="flex items-center justify-between gap-3 pespunte pt-2">
              <span className="text-sm text-tinta">{m}</span>
              <input name={m} inputMode="decimal" defaultValue={inicial.medidas[m]} placeholder="—" className="w-24 shrink-0 bg-superficie px-3 rounded-lg border border-linea-fuerte text-tinta text-right tabular-nums" />
            </label>
          ))}
        </div>
        {extras.length > 0 && (
          <p className="text-xs text-tinta-suave mt-3">
            Otras medidas guardadas (se conservan): {extras.map(([n, v]) => `${n}: ${v}`).join(' · ')}
          </p>
        )}
      </fieldset>

      <div className="flex gap-3">
        <button type="button" onClick={alCancelar} className="flex-1 border border-linea-fuerte text-tinta py-3 rounded-full font-bold text-sm hover:bg-rosa-claro">Cancelar</button>
        <button type="submit" disabled={ocupado} className="flex-1 bg-rosa text-sobre-rosa py-3 rounded-full font-bold text-sm disabled:opacity-50">
          {ocupado ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
