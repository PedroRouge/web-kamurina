/**
 * Arreglos antiguos usan `nombreCliente`, `createdAt` y estados sueltos. Solo se adapta la lectura:
 * el documento guardado (incluido `costo`) no se toca.
 */
export const normalizarArreglo = (a) => ({
  ...a,
  cliente: a.cliente || a.nombreCliente || '',
  creadoEn: a.creadoEn || a.createdAt,
  estado: a.estado === 'entregado' ? 'entregado' : 'activo'
});
