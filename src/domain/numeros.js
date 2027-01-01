const MILES = /^[1-9]\d{0,2}(\.\d{3})+$/;

const aNumero = (texto, fallback) => {
  if (texto === '') return fallback;
  const n = Number(texto);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
};

const limpiar = (valor) => String(valor).replace(/[$\s]/g, '');

/** Dinero en formato es-AR: el punto es de miles ("15.000" -> 15000) y la coma, decimal. */
export const parseNumero = (valor, fallback = 0) => {
  if (valor === null || valor === undefined || valor === '') return fallback;
  if (typeof valor === 'number') return Number.isFinite(valor) ? Math.max(0, valor) : fallback;
  let t = limpiar(valor);
  if (t.includes('.') && t.includes(',')) {
    t = t.lastIndexOf(',') > t.lastIndexOf('.')
      ? t.replace(/\./g, '').replace(',', '.')
      : t.replace(/,/g, '');
  } else if (t.includes(',')) {
    t = t.replace(',', '.');
  } else if (MILES.test(t)) {
    t = t.replace(/\./g, '');
  }
  return aNumero(t, fallback);
};

/** Cantidades que no son dinero (cm, horas, margen): punto o coma son decimales. */
export const parseDecimal = (valor, fallback = 0) => {
  if (valor === null || valor === undefined || valor === '') return fallback;
  if (typeof valor === 'number') return parseNumero(valor, fallback);
  return aNumero(limpiar(valor).replace(',', '.'), fallback);
};

/** Mensaje para un importe escrito a mano, o '' si sirve (vacío incluido). `parseNumero` recorta negativos a 0. */
export const errorDeImporte = (texto, campo = 'El precio') => {
  const t = String(texto ?? '').trim();
  const plural = campo.startsWith('Los ');
  if (t.includes('-')) return `${campo} no ${plural ? 'pueden ser negativos' : 'puede ser negativo'}.`;
  if (t && Number.isNaN(parseNumero(t, NaN))) return `${campo} no ${plural ? 'son un número válido' : 'es un número válido'}.`;
  return '';
};

export const formatearMoneda = (valor) => `$${parseNumero(valor).toLocaleString('es-AR')}`;

/** Texto inicial de un campo de dinero: sin separador de miles para que se relea igual. */
export const valorDineroInicial = (valor) => {
  const n = parseNumero(valor);
  return n ? n.toLocaleString('es-AR', { useGrouping: false, maximumFractionDigits: 2 }) : '';
};

export const redondear = (n) => Math.round(n * 100) / 100;
