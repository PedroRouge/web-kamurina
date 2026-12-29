// Numeración argentina: 10 dígitos (código de área + número). WhatsApp antepone 549.
const quitarQuince = (n) => {
  if (n.length !== 12) return n;
  const largos = n.startsWith('11') ? [2] : [3, 4];
  const largo = largos.find((l) => n.slice(l, l + 2) === '15');
  return largo ? n.slice(0, largo) + n.slice(largo + 2) : n;
};

/** Los 10 dígitos nacionales, o null si falta el código de área. */
export const telefonoNacional = (telefono) => {
  let n = String(telefono || '').replace(/\D/g, '').replace(/^00/, '');
  if (n.startsWith('54') && n.length > 10) n = n.slice(2).replace(/^9/, '');
  n = quitarQuince(n.replace(/^0/, ''));
  return n.length === 10 && /^(11|2|3)/.test(n) ? n : null;
};

export const telefonoWhatsApp = (telefono) => {
  const nacional = telefonoNacional(telefono);
  return nacional ? `549${nacional}` : null;
};

export const urlWhatsApp = (telefono, mensaje) => {
  const numero = telefonoWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : null;
};

export const validarTelefono = (telefono) => /^\d{6,15}$/.test(String(telefono || '').trim());
