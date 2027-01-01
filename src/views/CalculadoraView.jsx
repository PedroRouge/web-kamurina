import { useState } from 'react';
import { formatearMoneda, valorDineroInicial } from '../domain/numeros';
import { calcularPresupuesto } from '../domain/presupuesto';
import { numeroVisible } from '../domain/pedidos';
import { errorDePrecio } from '../domain/pagos';
import { parseDecimal, parseNumero } from '../domain/numeros';
import { handleKeyDownEnter } from '../utils/helpers';

const DECIMALES = ['cm', 'horas', 'margen'];
const errorDe = (campo, texto) => {
  if (!String(texto).trim()) return '';
  // El parser recorta los negativos a 0: el signo se mira en el texto.
  if (String(texto).includes('-')) return 'No puede ser negativo.';
  const valor = (DECIMALES.includes(campo) ? parseDecimal : parseNumero)(texto, NaN);
  if (Number.isNaN(valor)) return 'Escribí solo números.';
  return '';
};

export default function CalculadoraView({ calc, setCalc, telas, pedidos, acciones, pedirConfirmacion, mostrarToast, ir }) {
  const [pedidoId, setPedidoId] = useState('');
  const { materiales, manoObra, costoTotal, precioFinal, gananciaNeta } = calcularPresupuesto(calc);
  const errores = Object.fromEntries(Object.entries(calc).map(([campo, texto]) => [campo, errorDe(campo, texto)]));
  const conError = Object.values(errores).some(Boolean);
  const handleChange = (campo, valor) => setCalc((previo) => ({ ...previo, [campo]: valor }));

  const asignar = (e) => {
    e.preventDefault();
    if (conError) return mostrarToast('Corregí los campos marcados antes de asignar.', 'error');
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return mostrarToast('Elegí el pedido al que querés asignar el precio.');
    if (precioFinal <= 0) return mostrarToast('Completá el cálculo: el precio tiene que ser mayor a 0.');
    const invalido = errorDePrecio(pedido, precioFinal);
    if (invalido) return mostrarToast(invalido, 'error');
    const anterior = pedido.precio > 0 ? ` (hoy tiene ${formatearMoneda(pedido.precio)})` : '';
    pedirConfirmacion({
      text: `¿Asignar ${formatearMoneda(precioFinal)} a "${pedido.prenda}" de ${pedido.cliente}${anterior}?`,
      confirmText: 'Asignar',
      action: async () => {
        if (await acciones.asignarPrecio(pedido, { precio: precioFinal, materiales, manoObra })) ir('dashboard');
      }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">

      {/* ── FORMULARIO (2 columnas) ── */}
      <div className="min-w-0 md:col-span-2">
        <h2 className="text-3xl mb-5">Calculadora de presupuestos</h2>

        <div className="mb-4">
          <label htmlFor="calc-tela" className="block text-xs text-stone-400 mb-1">Cargar precio desde el catálogo de telas (opcional)</label>
          <select
            id="calc-tela"
            onChange={e => {
              const telaEncontrada = telas.find(t => t.nombre === e.target.value);
              // Una tela sin precio limpia el costo para no arrastrar el de la anterior.
              if (telaEncontrada) handleChange('costoMetro', valorDineroInicial(telaEncontrada.precio));
            }}
            className="campo"
          >
            <option value="">Seleccionar tela del catálogo...</option>
            {telas.map(t => <option key={t.id} value={t.nombre}>{t.nombre} {t.precio ? `(${formatearMoneda(t.precio)}/m)` : '(Sin precio)'}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {[
            { campo: 'cm',               label: 'Centímetros de tela (cm)',       placeholder: 'Ej: 150' },
            { campo: 'costoMetro',        label: 'Costo por Metro ($)',            placeholder: 'Ej: 8500' },
            { campo: 'avios',             label: 'Avíos y Cierres ($)',            placeholder: 'Ej: 2000' },
            { campo: 'horas',             label: 'Horas estimadas de confección',  placeholder: 'Ej: 4',    step: '0.5' },
            { campo: 'valorHora',         label: 'Valor por Hora ($)',             placeholder: 'Ej: 5000' },
            { campo: 'margen',            label: 'Margen extra (%)',               placeholder: 'Ej: 20',   step: undefined },
          ].map(({ campo, label, placeholder }) => (
            <div key={campo}>
              <label className="text-xs text-stone-400 block mb-1">{label}</label>
              <input
                type="text"
                inputMode="decimal"
                placeholder={placeholder}
                aria-label={label}
                value={calc[campo]}
                onChange={e => handleChange(campo, e.target.value)}
                aria-invalid={Boolean(errores[campo])}
                className="campo"
              />
              {errores[campo] && <p role="alert" className="text-sm text-tiza mt-1">{errores[campo]}</p>}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="text-xs text-stone-400 block mb-1">Precio Personalizado / Redondeado ($) — Opcional</label>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Precio personalizado"
              placeholder="Dejá en blanco para usar el cálculo automático"
              value={calc.precioPersonalizado}
              onChange={e => handleChange('precioPersonalizado', e.target.value)}
              aria-invalid={Boolean(errores.precioPersonalizado)}
              className="campo"
            />
            {errores.precioPersonalizado && <p role="alert" className="text-sm text-tiza mt-1">{errores.precioPersonalizado}</p>}
          </div>
        </div>

        <div className="text-2xl font-bold mb-6 text-center text-white bg-stone-950/70 p-4 rounded-2xl border border-stone-800">
          Total a cobrar: <span className="text-salvia">{conError ? 'revisá los datos' : formatearMoneda(precioFinal)}</span>
        </div>

        <form onSubmit={asignar} onKeyDown={handleKeyDownEnter} className="border-t border-stone-800 pt-6">
          <label className="block text-sm text-stone-400 mb-2">Asignar precio calculado a pedido existente:</label>
          {pedidos.length === 0 ? (
            <p className="text-stone-400 text-xs italic mb-4">No hay pedidos disponibles para asignar precio.</p>
          ) : (
            <>
              <select aria-label="Pedido" value={pedidoId} onChange={(e) => setPedidoId(e.target.value)} className="campo mb-4">
                <option value="">Elegí un pedido...</option>
                {pedidos.map(p => <option key={p.id} value={p.id}>{p.cliente} — {p.prenda} ({numeroVisible(p)})</option>)}
              </select>
              <button type="submit" className="w-full bg-cinta text-stone-950 py-3 rounded-xl font-bold">
                Asignar precio al pedido
              </button>
            </>
          )}
        </form>
      </div>

      {/* ── DESGLOSE (debajo en mobile, derecha en desktop) ── */}
      <div className="bg-stone-900 border border-stone-800 p-5 rounded-2xl flex flex-col gap-4">
        <div>
          <h3 className="titulo text-xl mb-4">Desglose de costos</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-stone-400">
              <span>Materiales:</span>
              <span className="text-white font-medium">{formatearMoneda(materiales)}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Mano de Obra:</span>
              <span className="text-white font-medium">{formatearMoneda(manoObra)}</span>
            </div>
            <div className="flex justify-between text-stone-400 border-t border-stone-800/50 pt-2">
              <span>Costo Total:</span>
              <span className="text-white font-medium">{formatearMoneda(costoTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Precio de Venta:</span>
              <span className="text-white font-bold">{formatearMoneda(precioFinal)}</span>
            </div>
          </div>
        </div>

        <div className="bg-stone-950/60 p-4 rounded-2xl border border-stone-800 text-center mt-auto">
          <span className="block text-xs text-stone-400 mb-1">Ganancia neta estimada</span>
          <span className="text-2xl font-bold text-salvia">{formatearMoneda(gananciaNeta)}</span>
        </div>
      </div>

    </div>
  );
}
