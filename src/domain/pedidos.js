import { ELIGIENDO, ENTREGADO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { parseNumero } from './numeros';
import { hoyISO } from './fechas';
import { construirPago, estaPagado } from './pagos';

const TERMINADOS = [ENTREGADO, RECHAZADO];

/** Los pedidos viejos usan 'PED-n' como id y pueden no tener createdAt. */
export const marcaDeTiempo = (pedido) =>
  Number(pedido?.createdAt) || Number(String(pedido?.id || '').replace('PED-', '')) || 0;

export const numeroVisible = (pedido) => pedido?.numero || pedido?.id || '';

export const nuevoNumeroPedido = (id, fecha = new Date()) =>
  `PED-${hoyISO(fecha).slice(2).replaceAll('-', '')}-${String(id).replaceAll('-', '').slice(0, 4).toUpperCase()}`;

export const masRecientes = (a, b) => marcaDeTiempo(b) - marcaDeTiempo(a);

export const estaAtrasado = (pedido, hoy = hoyISO()) =>
  Boolean(pedido.entrega) && pedido.entrega < hoy && ![...TERMINADOS, PENDIENTE].includes(pedido.estado);

const grupo = (pedido) => {
  if (TERMINADOS.includes(pedido.estado)) return 2;
  return pedido.entrega ? 0 : 1;
};

/** Con fecha de entrega (la más próxima primero), luego sin fecha, al final los terminados. */
export const ordenarPorUrgencia = (pedidos) => [...pedidos].sort((a, b) => {
  const g = grupo(a) - grupo(b);
  if (g) return g;
  return (grupo(a) === 0 && a.entrega.localeCompare(b.entrega)) || masRecientes(a, b);
});

/** Solo las claves cuyo valor difiere del que había al abrir el formulario. */
export const camposCambiados = (inicial, actual) => Object.fromEntries(
  Object.entries(actual).filter(([clave, valor]) => JSON.stringify(valor) !== JSON.stringify(inicial[clave]))
);

const texto = (v) => String(v || '').trim();

/** @returns {string|null} mensaje para la usuaria, o null si el formulario es válido */
export const validarPedido = ({ prenda, precio, sena }) => {
  if (!texto(prenda)) return 'Indicá la prenda.';
  const valorPrecio = parseNumero(precio, texto(precio) ? NaN : 0);
  const valorSena = parseNumero(sena, texto(sena) ? NaN : 0);
  if (Number.isNaN(valorPrecio)) return 'El precio no es un número válido.';
  if (Number.isNaN(valorSena)) return 'La seña no es un número válido.';
  if (valorSena > 0 && valorPrecio <= 0) return 'Cargá el precio antes de registrar una seña.';
  if (valorSena > valorPrecio) return 'La seña no puede superar el precio.';
  return null;
};

export const construirPedido = (form, cliente, { id, pagoId, ahora = new Date(), foto = '' }) => {
  const precio = parseNumero(form.precio);
  const sena = parseNumero(form.sena);
  const pagos = sena > 0 ? [construirPago({ id: pagoId, monto: sena, metodo: form.metodo, ahora })] : [];
  return {
    id,
    numero: nuevoNumeroPedido(id, ahora),
    createdAt: ahora.getTime(),
    clienteId: cliente?.authUid || cliente?.id || '',
    cliente: cliente?.nombre || '',
    telefono: cliente?.telefono || '',
    prenda: texto(form.prenda),
    estado: ELIGIENDO,
    entrega: form.entrega || '',
    descripcionDetalle: texto(form.descripcionDetalle),
    precio,
    pagado: estaPagado({ precio, pagos }),
    pagos,
    tela: form.tela || '',
    foto,
    fotos: foto ? [foto] : [],
    ocultoDashboard: false,
    materialesCosto: 0,
    manoObraCosto: 0,
    gastos: 0,
    motivoRechazo: ''
  };
};

export const fotosDe = (pedido) => pedido?.fotos || (pedido?.foto ? [pedido.foto] : []);
