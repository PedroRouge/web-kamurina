import { useId, useState } from 'react';
import { Banknote, Trash2, TriangleAlert, X } from 'lucide-react';
import CampoDinero from '../components/CampoDinero';
import { errorDeImporte, formatearMoneda, parseNumero, valorDineroInicial } from '../domain/numeros';
import { errorDePrecio, estaPagado, saldo, totalPagado } from '../domain/pagos';
import { camposCambiados, masRecientes } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';

const FORM_VACIO = { cliente: '', descripcion: '', precio: '' };

const validar = (form, abierto, arreglo) => {
  if (!form.cliente.trim()) return 'El nombre del cliente es obligatorio.';
  if (!form.descripcion.trim()) return 'La descripción es obligatoria.';
  if (!String(form.precio).trim()) return 'El precio es obligatorio (podés ingresar 0).';
  // Lo cobrado solo se controla si el precio cambió: editar otro dato no queda trabado.
  return arreglo && form.precio !== abierto.precio ? errorDePrecio(arreglo, form.precio) : errorDeImporte(form.precio);
};

function FormArreglo({ inicial, arreglo, onGuardar, onCancelar, titulo, labelBoton }) {
  const id = useId();
  const [abierto] = useState(inicial);
  const [form, setForm] = useState(inicial);
  const [errorLocal, setErrorLocal] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const [enviar, guardando] = useAccionUnica(async () => {
    const error = validar(form, abierto, arreglo);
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
      className="bg-stone-900 border border-stone-700 rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <h3 className="titulo text-xl">{titulo}</h3>

      {errorLocal && (
        <div role="alert" className="flex gap-2 bg-red-950/60 border border-red-900 text-tiza text-sm px-4 py-3 rounded-xl">
          <TriangleAlert aria-hidden="true" size={18} className="shrink-0" /> {errorLocal}
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor={`${id}-cliente`} className="text-xs text-stone-400">Nombre del cliente *</label>
        <input
          id={`${id}-cliente`}
          name="cliente"
          value={form.cliente}
          onChange={handleChange}
          placeholder="Ej: María González"
          className="campo"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor={`${id}-desc`} className="text-xs text-stone-400">Descripción del arreglo *</label>
        <textarea
          id={`${id}-desc`}
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          rows={3}
          placeholder="Ej: Subir ruedo 3cm, cambiar cierre..."
          className="campo"
        />
      </div>

      <div className="space-y-1">
        <span className="text-xs text-stone-400">Precio *</span>
        <CampoDinero
          name="precio"
          aria-label="Precio"
          value={form.precio}
          onChange={handleChange}
          placeholder="0"
          className="campo"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={guardando}
          className="flex-1 bg-cinta text-stone-950 font-bold rounded-xl text-sm disabled:opacity-50"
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
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-3xl">Arreglos</h2>
        {!formAbierto && (
          <button onClick={() => setFormAbierto(true)} className="bg-stone-100 text-stone-950 font-bold px-4 rounded-xl text-sm">
            Nuevo arreglo
          </button>
        )}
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
            aria-pressed={tab === key}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
              tab === key
                ? 'bg-stone-100 text-stone-950'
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
        <div className="text-center py-16 text-stone-400">
          {tab === 'activos' ? 'No hay arreglos activos.' : 'No hay arreglos entregados.'}
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map(a => (
            <div key={a.id} className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden">
              {editandoId === a.id ? (
                <div className="p-4">
                  <FormArreglo
                    arreglo={a}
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
                    <p className="texto-libre font-semibold text-white">{a.cliente}</p>
                    <p className="texto-libre text-sm text-stone-400 line-clamp-2">{a.descripcion}</p>
                    <p className={`font-semibold text-sm ${a.precio > 0 ? 'text-salvia' : 'text-stone-400'}`}>
                      {a.precio === undefined ? 'Sin precio cargado' : formatearMoneda(a.precio)}
                    </p>
                    {a.precio === undefined && a.costo !== undefined && (
                      <p className="text-xs text-stone-400">Costo anotado antes: {formatearMoneda(a.costo)}</p>
                    )}
                    {a.precio > 0 && (
                      <p className="text-xs text-stone-400">
                        {estaPagado(a) ? 'Pagado' : `Abonado ${formatearMoneda(totalPagado(a))} · Saldo ${formatearMoneda(saldo(a))}`}
                      </p>
                    )}
                    {(a.pagos || []).map((pago) => (
                      <p key={pago.id} className="text-xs text-stone-400 flex items-center gap-2 tabular-nums">
                        {formatearMoneda(pago.monto)} · {pago.metodo} · {pago.fecha}
                        <button
                          onClick={() => pedirConfirmacion({ text: `¿Eliminar este pago de ${formatearMoneda(pago.monto)}?`, action: () => eliminarPago('arreglos', a, pago) })}
                          className="flex items-center justify-center text-stone-400 hover:text-tiza"
                          aria-label={`Eliminar pago de ${formatearMoneda(pago.monto)}`}
                        ><X aria-hidden="true" size={16} /></button>
                      </p>
                    ))}
                  </div>

                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      {parseNumero(a.precio) > 0 && !estaPagado(a) && (
                        <button onClick={() => abrirPago('arreglos', a.id)} className="flex items-center gap-2 text-sm font-bold px-3 rounded-xl bg-cinta text-stone-950">
                          <Banknote aria-hidden="true" size={16} /> Registrar pago
                        </button>
                      )}
                      <button
                        onClick={() => { setEditandoId(a.id); setFormAbierto(false); }}
                        className="text-sm font-semibold px-3 rounded-xl border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => acciones.cambiarEstado(a)}
                        className={`text-sm font-semibold px-3 rounded-xl border transition-colors ${
                          a.estado === 'activo'
                            ? 'bg-amber-950/50 text-amber-300 border-amber-900/50 hover:bg-amber-900/50'
                            : 'bg-emerald-950/50 text-emerald-400 border-emerald-900/50 hover:bg-emerald-900/50'
                        }`}
                      >
                        {a.estado === 'activo' ? 'Marcar entregado' : 'Reactivar'}
                      </button>
                      <button
                        onClick={() => pedirConfirmacion({ text: `¿Eliminar el arreglo de ${a.cliente}? No se puede deshacer.`, action: () => acciones.borrar(a.id) })}
                        className="flex items-center justify-center text-stone-400 hover:text-tiza"
                        aria-label={`Eliminar arreglo de ${a.cliente}`}
                      >
                        <Trash2 aria-hidden="true" size={16} />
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
