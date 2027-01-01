import { errorDeImporte, formatearMoneda, parseNumero, redondear } from './numeros';
import { hoyISO, fechaCorta } from './fechas';

export const totalPagado = (item) =>
  redondear((item?.pagos || []).reduce((suma, pago) => suma + parseNumero(pago.monto), 0));

export const saldo = (item) => Math.max(0, redondear(parseNumero(item?.precio) - totalPagado(item)));

/** Se deriva de los pagos y el precio actual; no se confía en el campo guardado. */
export const estaPagado = (item) => parseNumero(item?.precio) > 0 && saldo(item) === 0;

/** Un precio nuevo no puede ser inválido ni quedar por debajo de lo ya cobrado. */
export const errorDePrecio = (item, texto) => {
  const error = errorDeImporte(texto);
  if (error) return error;
  const cobrado = totalPagado(item);
  return parseNumero(texto) < cobrado ? `El precio no puede ser menor a lo ya cobrado (${formatearMoneda(cobrado)}).` : '';
};

export const validarPago = (item, monto) => {
  if (!Number.isFinite(monto) || monto <= 0) return { ok: false, motivo: 'monto' };
  if (parseNumero(item?.precio) <= 0) return { ok: false, motivo: 'sin-precio' };
  const pendiente = saldo(item);
  if (pendiente <= 0) return { ok: false, motivo: 'sin-saldo' };
  return monto > pendiente ? { ok: false, motivo: 'excede' } : { ok: true };
};

/** `id` y `ahora` se fijan al abrir el formulario: repetir el envío no duplica el pago. */
export const construirPago = ({ id, monto, metodo, ahora }) => {
  const fechaISO = hoyISO(ahora);
  return { id, monto, metodo: metodo || 'Efectivo', fecha: fechaCorta(fechaISO), fechaISO, ts: ahora.getTime() };
};
