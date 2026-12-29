import { useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import { formatearMoneda, parseNumero, valorDineroInicial } from '../domain/numeros';
import { estaPagado, saldo, totalPagado } from '../domain/pagos';
import { camposCambiados, masRecientes } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';

const FORM_VACIO = { cliente: '', descripcion: '', precio: '' };

const validar = (form) => {
  if (!form.cliente.trim()) return 'El nombre del cliente es obligatorio.';
  if (!form.descripcion.trim()) return 'La descripción es obligatoria.';
  if (!String(form.precio).trim()) return 'El precio es obligatorio (podés ingresar 0).';
  return Number.isNaN(parseNumero(form.precio, NaN)) ? 'El precio no es un número válido.' : '';
};

function FormArreglo({ inicial, onGuardar, onCancelar, titulo, labelBoton }) {
  const [abierto] = useState(inicial);
  const [form, setForm] = useState(inicial);
  const [errorLocal, setErrorLocal] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const [enviar, guardando] = useAccionUnica(async () => {
    const error = validar(form);
    setErrorLocal(error);
    if (!error) await onGuardar(form, camposCambiados(abierto, form));
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    enviar();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 space-y-4 backdrop-blur-sm"
    >
      <h3 className="font-semibold text-stone-200">{titulo}</h3>

      {errorLocal && (
        <div className="bg-red-950/60 border border-red-800/60 text-red-300 text-sm px-4 py-3 rounded-xl">
          ⚠️ {errorLocal}
        </div>
      )}

      <div className="space-y-1">
        <label className="text-xs text-stone-400">Nombre del cliente *</label>
        <input
          name="cliente"
          value={form.cliente}
          onChange={handleChange}
          placeholder="Ej: María González"
          className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-stone-500"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-stone-400">Descripción del arreglo *</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          rows={3}
          placeholder="Ej: Subir ruedo 3cm, cambiar cierre..."
          className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-stone-500 resize-none"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-stone-400">Precio *</label>
        <CampoDinero
          name="precio"
          aria-label="Precio"
          value={form.precio}
          onChange={handleChange}
          placeholder="0"
          className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-stone-500"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={guardando}
          className="flex-1 bg-white text-stone-950 font-semibold py-2.5 rounded-xl text-sm hover:bg-stone-200 transition-colors disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : labelBoton}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className="px-4 py-2.5 rounded-xl text-sm text-stone-400 border border-stone-700 hover:text-stone-200 hover:border-stone-500 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function ArreglosView({ arreglos, formAbierto, setFormAbierto, acciones, abrirPago, eliminarPago, pedirConfirmacion }) {
  const [tab, setTab] = useState('activos');
  const [editandoId, setEditandoId] = useState(null);
  // Id fijo por cada formulario abierto: reintentar no crea dos arreglos.
  const [nuevoId, setNuevoId] = useState(() => crypto.randomUUID());

  const crear = async (form) => {
    if (await acciones.crear({ id: nuevoId, ...form })) {
      setNuevoId(crypto.randomUUID());
      setFormAbierto(false);
    }
  };

  const editar = async (arreglo, cambios) => {
    if (!Object.keys(cambios).length || await acciones.editar(arreglo, cambios)) setEditandoId(null);
  };

  const ordenados = [...arreglos].sort((a, b) => masRecientes({ createdAt: a.creadoEn }, { createdAt: b.creadoEn }));
  const activos = ordenados.filter(a => a.estado === 'activo');
  const entregados = ordenados.filter(a => a.estado === 'entregado');
  const lista = tab === 'activos' ? activos : entregados;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Arreglos</h2>
        <button
          onClick={() => setFormAbierto(v => !v)}
          className="bg-white text-stone-950 font-semibold px-4 py-2 rounded-xl text-sm hover:bg-stone-200 transition-colors"
        >
          {formAbierto ? 'Cancelar' : '+ Nuevo arreglo'}
        </button>
      </div>

      {formAbierto && (
        <FormArreglo
          inicial={FORM_VACIO}
          onGuardar={crear}
          onCancelar={() => setFormAbierto(false)}
          titulo="Registrar arreglo"
          labelBoton="Guardar arreglo"
        />
      )}

      {/* Pestañas */}
      <div className="flex gap-2">
        {[['activos', activos], ['entregados', entregados]].map(([key, lista]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
              tab === key
                ? 'bg-white text-stone-950'
                : 'bg-stone-900/60 text-stone-400 border border-stone-700 hover:text-stone-200'
            }`}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
            {lista.length > 0 && (
              <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === key ? 'bg-stone-200 text-stone-800' : 'bg-stone-700 text-stone-300'}`}>
                {lista.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="text-center py-16 text-stone-500 text-sm italic">
          {tab === 'activos' ? 'No hay arreglos activos.' : 'No hay arreglos entregados.'}
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map(a => (
            <div key={a.id} className="bg-stone-900/70 border border-stone-800 rounded-2xl overflow-hidden">
              {editandoId === a.id ? (
                <div className="p-4">
                  <FormArreglo
                    inicial={{ cliente: a.cliente || '', descripcion: a.descripcion || '', precio: valorDineroInicial(a.precio) || '0' }}
                    onGuardar={(_form, cambios) => editar(a, cambios)}
                    onCancelar={() => setEditandoId(null)}
                    titulo="Editar arreglo"
                    labelBoton="Guardar cambios"
                  />
                </div>
              ) : (
                <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-white">{a.cliente}</p>
                    <p className="text-sm text-stone-400 line-clamp-2">{a.descripcion}</p>
                    <p className={`font-semibold text-sm ${a.precio > 0 ? 'text-emerald-400' : 'text-stone-500'}`}>
                      {formatearMoneda(a.precio)}
                    </p>
                    {a.precio > 0 && (
                      <p className="text-xs text-stone-400">
                        {estaPagado(a) ? 'Pagado' : `Abonado ${formatearMoneda(totalPagado(a))} · Saldo ${formatearMoneda(saldo(a))}`}
                      </p>
                    )}
                    {(a.pagos || []).map((pago) => (
                      <p key={pago.id} className="text-[11px] text-stone-500 flex items-center gap-2">
                        {formatearMoneda(pago.monto)} · {pago.metodo} · {pago.fecha}
                        <button
                          onClick={() => pedirConfirmacion({ text: `¿Eliminar este pago de ${formatearMoneda(pago.monto)}?`, action: () => eliminarPago('arreglos', a, pago) })}
                          className="tap-target text-stone-500 hover:text-red-400"
                          aria-label={`Eliminar pago de ${formatearMoneda(pago.monto)}`}
                        >✕</button>
                      </p>
                    ))}
                  </div>

                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      {parseNumero(a.precio) > 0 && !estaPagado(a) && (
                        <button onClick={() => abrirPago('arreglos', a.id)} className="tap-target text-xs font-bold px-3 py-1.5 rounded-xl bg-white text-stone-950">
                          Registrar pago
                        </button>
                      )}
                      <button
                        onClick={() => { setEditandoId(a.id); setFormAbierto(false); }}
                        className="tap-target text-xs font-medium px-3 py-1.5 rounded-xl border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => acciones.cambiarEstado(a)}
                        className={`tap-target text-xs font-medium px-3 py-1.5 rounded-xl border transition-colors ${
                          a.estado === 'activo'
                            ? 'bg-amber-950/50 text-amber-300 border-amber-900/50 hover:bg-amber-900/50'
                            : 'bg-emerald-950/50 text-emerald-400 border-emerald-900/50 hover:bg-emerald-900/50'
                        }`}
                      >
                        {a.estado === 'activo' ? 'Marcar entregado' : 'Reactivar'}
                      </button>
                      <button
                        onClick={() => pedirConfirmacion({ text: `¿Eliminar el arreglo de ${a.cliente}? No se puede deshacer.`, action: () => acciones.borrar(a.id) })}
                        className="tap-target text-xs text-stone-500 hover:text-red-400 transition-colors px-2 py-1.5"
                        title="Eliminar arreglo"
                      >
                        ✕
                      </button>
                    </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
