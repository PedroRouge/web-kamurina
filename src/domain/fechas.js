// Fechas siempre en hora local (nunca toISOString: cambia de día o de mes por la noche).
const dos = (n) => String(n).padStart(2, '0');

export const hoyISO = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;

/** 'YYYY-MM' desde un timestamp o una fecha 'YYYY-MM-DD'. Devuelve '' si no es una fecha. */
export const mesLocal = (valor) => {
  if (typeof valor === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(valor)) return valor.slice(0, 7);
  if (!valor) return '';
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? '' : hoyISO(fecha).slice(0, 7);
};

/** Fecha 'YYYY-MM-DD' de un pago nuevo (fechaISO) o legado ('d/m/aaaa'); null si no se entiende. */
export const fechaDePago = (pago) => {
  if (pago?.fechaISO) return pago.fechaISO;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(pago?.fecha || '').trim());
  return m ? `${m[3]}-${dos(m[2])}-${dos(m[1])}` : null;
};

/** 'YYYY-MM-DD' -> 'd/m/aaaa'. */
export const fechaCorta = (iso) => {
  const [a, m, d] = String(iso || '').split('-');
  return a && m && d ? `${Number(d)}/${Number(m)}/${a}` : '';
};
