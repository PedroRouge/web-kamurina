import { ENTREGADO, RECHAZADO } from '../constants/estados';
import { hoyISO } from '../domain/fechas';
import { estaAtrasado } from '../domain/pedidos';

const aFecha = (iso) => new Date(`${iso}T00:00:00`);

/** Texto y tono de la fecha de entrega para la tarjeta. */
export const describirEntrega = (pedido, hoy = hoyISO()) => {
  if (!pedido.entrega) return { texto: 'Sin fecha de entrega', tono: 'neutro' };
  const fecha = aFecha(pedido.entrega).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
  if ([ENTREGADO, RECHAZADO].includes(pedido.estado)) return { texto: `Entrega ${fecha}`, tono: 'neutro' };
  const dias = Math.round((aFecha(pedido.entrega) - aFecha(hoy)) / 86400000);
  if (estaAtrasado(pedido, hoy)) return { texto: `Atrasado ${-dias} ${dias === -1 ? 'día' : 'días'} · ${fecha}`, tono: 'atrasado' };
  if (dias === 0) return { texto: 'Entrega hoy', tono: 'pronto' };
  if (dias === 1) return { texto: 'Entrega mañana', tono: 'pronto' };
  return { texto: `Entrega ${fecha}`, tono: dias > 0 && dias <= 7 ? 'pronto' : 'neutro' };
};
