import { useId, useState } from 'react';
import { Banknote, Trash2, TriangleAlert, X } from 'lucide-react';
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
  const id = useId();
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
      className="bg-superficie border border-linea-fuerte rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <h3 className="titulo text-xl">{titulo}</h3>

      {errorLocal && (
        <div role="alert" className="flex gap-2 bg-peligro-claro border border-peligro/50 text-peligro text-sm px-4 py-3 rounded-xl">
          <TriangleAlert aria-hidden="true" size={18} className="shrink-0" /> {errorLocal}
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor={`${id}-cliente`} className="text-xs text-tinta-suave">Nombre del cliente *</label>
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
        <label htmlFor={`${id}-desc`} className="text-xs text-tinta-suave">Descripción del arreglo *</label>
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
        <span className="text-xs text-tinta-suave">Precio *</span>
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
          className="flex-1 bg-rosa text-sobre-rosa font-bold rounded-full text-sm disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : labelBoton}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className="px-4 py-2.5 rounded-full text-sm text-tinta-suave border border-linea-fuerte hover:text-tinta hover:border-oxido transition-colors"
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
          <button onClick={() => setFormAbierto(true)} className="bg-rosa text-sobre-rosa font-bold px-4 rounded-full text-sm">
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
                ? 'bg-tinta text-papel'
                : 'bg-superficie text-tinta-suave border border-linea-fuerte hover:text-tinta'
            }`}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
            {lista.length > 0 && (
              <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === key ? 'bg-papel/15 text-papel' : 'bg-rosa text-sobre-rosa'}`}>
                {lista.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="text-center py-16 text-tinta-suave">
          {tab === 'activos' ? 'No hay arreglos activos.' : 'No hay arreglos entregados.'}
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map(a => (
            <div key={a.id} className="bg-superficie border border-linea shadow-suave rounded-2xl overflow-hidden">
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
                    <p className="font-semibold text-tinta">{a.cliente}</p>
                    <p className="text-sm text-tinta-suave line-clamp-2">{a.descripcion}</p>
                    <p className={`font-semibold text-sm ${a.precio > 0 ? 'text-exito' : 'text-tinta-suave'}`}>
                      {formatearMoneda(a.precio)}
                    </p>
                    {a.precio > 0 && (
                      <p className="text-xs text-tinta-suave">
                        {estaPagado(a) ? 'Pagado' : `Abonado ${formatearMoneda(totalPagado(a))} · Saldo ${formatearMoneda(saldo(a))}`}
                      </p>
                    )}
                    {(a.pagos || []).map((pago) => (
                      <p key={pago.id} className="text-xs text-tinta-suave flex items-center gap-2 tabular-nums">
                        {formatearMoneda(pago.monto)} · {pago.metodo} · {pago.fecha}
                        <button
                          onClick={() => pedirConfirmacion({ text: `¿Eliminar este pago de ${formatearMoneda(pago.monto)}?`, action: () => eliminarPago('arreglos', a, pago) })}
                          className="flex items-center justify-center text-tinta-suave hover:text-peligro"
                          aria-label={`Eliminar pago de ${formatearMoneda(pago.monto)}`}
                        ><X aria-hidden="true" size={16} /></button>
                      </p>
                    ))}
                  </div>

                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      {parseNumero(a.precio) > 0 && !estaPagado(a) && (
                        <button onClick={() => abrirPago('arreglos', a.id)} className="flex items-center gap-2 text-sm font-bold px-3 rounded-full bg-rosa text-sobre-rosa">
                          <Banknote aria-hidden="true" size={16} /> Registrar pago
                        </button>
                      )}
                      <button
                        onClick={() => { setEditandoId(a.id); setFormAbierto(false); }}
                        className="text-sm font-semibold px-3 rounded-full border border-linea-fuerte text-tinta hover:border-oxido hover:text-tinta transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => acciones.cambiarEstado(a)}
                        className={`text-sm font-semibold px-3 rounded-xl border transition-colors ${
                          a.estado === 'activo'
                            ? 'bg-rosa-claro text-oxido border-oxido/30 hover:bg-rosa-medio'
                            : 'bg-exito-claro text-exito border-exito/40 hover:bg-exito/15'
                        }`}
                      >
                        {a.estado === 'activo' ? 'Marcar entregado' : 'Reactivar'}
                      </button>
                      <button
                        onClick={() => pedirConfirmacion({ text: `¿Eliminar el arreglo de ${a.cliente}? No se puede deshacer.`, action: () => acciones.borrar(a.id) })}
                        className="flex items-center justify-center text-tinta-suave hover:text-peligro"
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
