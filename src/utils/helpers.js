/** Enter pasa al campo siguiente en vez de enviar el formulario a medio completar. */
export const handleKeyDownEnter = (e) => {
  const { tagName, type, form } = e.target;
  if (e.key !== 'Enter' || ['TEXTAREA', 'BUTTON', 'SELECT'].includes(tagName) || ['submit', 'button', 'file'].includes(type)) return;
  e.preventDefault();
  if (!form) return;
  const indice = Array.prototype.indexOf.call(form, e.target);
  form.elements[indice + 1]?.focus();
};
