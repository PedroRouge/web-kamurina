import { useMemo } from 'react';
import { actualizarArreglo, borrarArreglo, crearArreglo } from '../../services/repos';
import { parseNumero } from '../../domain/numeros';
import { estaPagado } from '../../domain/pagos';
import { guardarConAviso } from '../mensajes';

export function useArreglos({ mostrarToast }) {
  return useMemo(() => {
    const guardar = (operacion, exito, fallo) => guardarConAviso(mostrarToast, operacion, exito, fallo);
    return {
      crear: ({ id, cliente, descripcion, precio }) => guardar(
        () => crearArreglo({
          id, cliente: cliente.trim(), descripcion: descripcion.trim(),
          precio: parseNumero(precio), estado: 'activo', creadoEn: Date.now()
        }),
        'Arreglo registrado', 'No se pudo guardar el arreglo'
      ),
      editar: (arreglo, cambios) => {
        const datos = { ...cambios };
        if ('cliente' in datos) datos.cliente = datos.cliente.trim();
        if ('descripcion' in datos) datos.descripcion = datos.descripcion.trim();
        if ('precio' in datos) {
          datos.precio = parseNumero(datos.precio);
          datos.pagado = estaPagado({ ...arreglo, precio: datos.precio });
        }
        return guardar(() => actualizarArreglo(arreglo.id, datos), 'Arreglo actualizado', 'No se pudo actualizar el arreglo');
      },
      cambiarEstado: (arreglo) => {
        const estado = arreglo.estado === 'activo' ? 'entregado' : 'activo';
        return guardar(
          () => actualizarArreglo(arreglo.id, { estado }),
          estado === 'entregado' ? 'Marcado como entregado' : 'Marcado como activo', 'No se pudo cambiar el estado'
        );
      },
      borrar: (id) => guardar(() => borrarArreglo(id), 'Arreglo eliminado', 'No se pudo eliminar el arreglo')
    };
  }, [mostrarToast]);
}
