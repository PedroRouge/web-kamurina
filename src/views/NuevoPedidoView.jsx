import { useEffect, useState } from 'react';
import CampoDinero from '../components/CampoDinero';
import SelectorClienta, { NUEVA } from '../components/SelectorClienta';
import { METODOS_PAGO } from '../constants/estados';
import { useAccionUnica } from '../hooks/useAccionUnica';
import { handleKeyDownEnter } from '../utils/helpers';
import { parseNumero } from '../domain/numeros';
import { validarPedido } from '../domain/pedidos';

const errorImportes = ({ precio, sena }) => {
  if (parseNumero(precio, 0) < 0) return { precio: 'El precio no puede ser negativo.' };
  if (parseNumero(sena, 0) < 0) return { sena: 'La seña no puede ser negativa.' };
  const mensaje = validarPedido({ prenda: '-', precio, sena });
  if (!mensaje) return {};
  return mensaje.startsWith('El precio') ? { precio: mensaje } : { sena: mensaje };
};

const CAMPO = 'campo';

export default function NuevoPedidoView({ clientes, telas, clienteId = '', volver, ir, crear, conEspera }) {
  // Ids fijos mientras el formulario está abierto: reintentar no duplica pedido, clienta ni seña.
  const [ids] = useState(() => ({ id: crypto.randomUUID(), pagoId: crypto.randomUUID(), clienteNuevoId: crypto.randomUUID() }));
  const [preview, setPreview] = useState(null);
  const [importes, setImportes] = useState({ precio: '', sena: '' });
  const errores = errorImportes(importes);
  const anotar = (e) => setImportes((previo) => ({ ...previo, [e.target.name]: e.target.value }));
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const [enviar, ocupado] = useAccionUnica(async (form) => {
    const malo = errores.precio ? 'precio' : errores.sena ? 'sena' : null;
    if (malo) return form.elements[malo].focus();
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
    <form onSubmit={(e) => { e.preventDefault(); enviar(e.currentTarget); }} onKeyDown={handleKeyDownEnter} className="max-w-lg mx-auto w-full space-y-4">
      <h2 className="text-3xl">Nuevo pedido</h2>

      <SelectorClienta clientes={clientes} inicial={clienteId} />

      <label className="block text-xs text-stone-400">Prenda
        <input name="prenda" placeholder="Ej: vestido de fiesta" className={`${CAMPO} mt-1`} required />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-stone-400">Precio ($, opcional)
            <CampoDinero name="precio" onChange={anotar} aria-invalid={Boolean(errores.precio)} placeholder="0" className={`${CAMPO} mt-1`} />
          </label>
          {errores.precio && <p role="alert" className="text-sm text-tiza">{errores.precio}</p>}
        </div>
        <div>
          <label className="block text-xs text-stone-400">Seña ($, opcional)
            <CampoDinero name="sena" onChange={anotar} aria-invalid={Boolean(errores.sena)} placeholder="0" className={`${CAMPO} mt-1`} />
          </label>
          {errores.sena && <p role="alert" className="text-sm text-tiza">{errores.sena}</p>}
        </div>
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
      <label className="block text-xs text-stone-400">Tela (opcional)
      <select name="tela" className={`${CAMPO} mt-1`}>
        <option value="">Sin definir</option>
        {telas.map((t) => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
      </select>
      </label>
      <label className="block text-xs text-stone-400">Foto del pedido (opcional)
        <input
          name="fotoArchivo"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const archivo = e.target.files[0];
            setPreview(archivo ? URL.createObjectURL(archivo) : null);
          }}
          className="campo mt-1"
        />
      </label>
      {preview && <img src={preview} alt="Vista previa" className="w-20 h-20 object-contain rounded-xl border border-stone-700 bg-stone-950/60" />}

      <div className="flex gap-3">
        <button type="button" onClick={volver} className="w-full border border-stone-700 text-stone-200 rounded-xl font-bold hover:bg-stone-800">Cancelar</button>
        <button type="submit" disabled={ocupado} className="w-full bg-cinta text-stone-950 py-3 rounded-xl font-bold disabled:opacity-50">
          {ocupado ? 'Guardando...' : 'Crear pedido'}
        </button>
      </div>
    </form>
  );
}
