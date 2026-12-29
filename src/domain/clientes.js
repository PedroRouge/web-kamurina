import { telefonoNacional } from './telefono';

/** Minúsculas, sin tildes ni signos. */
export const normalizarTexto = (texto) => String(texto || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/** Vínculo real: solo por identificador, nunca por parecido de nombre o teléfono. */
export const pedidoEsDeCliente = (pedido, cliente) => Boolean(pedido?.clienteId) && Boolean(cliente) &&
  (pedido.clienteId === cliente.id || pedido.clienteId === cliente.authUid);

/** Pedidos sin dueña válida cuyo nombre o teléfono coincide exactamente. Se vinculan a mano. */
export const sugerirPedidosSinVincular = (cliente, pedidos, clientes) => {
  const nombre = normalizarTexto(cliente?.nombre);
  const telefono = telefonoNacional(cliente?.telefono);
  return pedidos.filter((p) =>
    !clientes.some((c) => pedidoEsDeCliente(p, c)) &&
    ((nombre && normalizarTexto(p.cliente) === nombre) || (telefono && telefonoNacional(p.telefono) === telefono))
  );
};

export const coincideBusqueda = (texto, ...campos) => {
  const buscado = normalizarTexto(texto);
  return !buscado || campos.some((campo) => normalizarTexto(campo).includes(buscado));
};
