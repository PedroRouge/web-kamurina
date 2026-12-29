import { useCallback, useMemo } from 'react';
import {
  actualizarPedido, agregarFoto, borrarPedido, crearPedidoConCliente, quitarFoto
} from '../../services/repos';
import { ELIGIENDO, RECHAZADO } from '../../constants/estados';
import { parseNumero } from '../../domain/numeros';
import { estaPagado } from '../../domain/pagos';
import { construirPedido, validarPedido } from '../../domain/pedidos';
import { validarTelefono } from '../../domain/telefono';
import { guardarConAviso } from '../mensajes';

const MOTIVO_POR_DEFECTO = 'Rechazado por el taller';

export function usePedidos({ mostrarToast, subirOEncolarFoto, clientes }) {
  const guardar = useCallback(
    (operacion, exito, fallo) => guardarConAviso(mostrarToast, operacion, exito, fallo),
    [mostrarToast]
  );

  /**
   * @param {object} form campos del formulario; `id`, `pagoId` y `clienteNuevoId` se fijan al abrirlo
   */
  const crear = useCallback(async (form) => {
    const invalido = validarPedido(form);
    if (invalido) {
      mostrarToast(invalido);
      return false;
    }
    let clienteNuevo = null;
    if (form.clienteNuevo) {
      const nombre = String(form.clienteNuevo.nombre || '').trim();
      const telefono = String(form.clienteNuevo.telefono || '').trim();
      if (!nombre) return mostrarToast('Indicá el nombre de la clienta.'), false;
      if (!validarTelefono(telefono)) return mostrarToast('El teléfono debe tener solo números (6 a 15 dígitos).'), false;
      clienteNuevo = { id: form.clienteNuevoId, nombre, telefono, medidas: {} };
    }
    const cliente = clienteNuevo || clientes.find((c) => c.id === form.clienteId);
    if (!cliente) return mostrarToast('Elegí una clienta.'), false;

    return guardar(async () => {
      const foto = await subirOEncolarFoto(form.archivo, {
        coleccion: 'pedidos', documentoId: form.id, campo: 'fotos', agregar: true
      });
      const pedido = construirPedido(form, cliente, { id: form.id, pagoId: form.pagoId, foto });
      return crearPedidoConCliente(pedido, clienteNuevo);
    }, 'Pedido creado', 'No se pudo crear el pedido');
  }, [clientes, guardar, mostrarToast, subirOEncolarFoto]);

  /** @param {object} cambios solo los campos que la usuaria modificó, como texto del formulario */
  const editar = useCallback((pedido, cambios) => {
    const datos = { ...cambios };
    if ('precio' in datos) datos.precio = parseNumero(datos.precio);
    if ('gastos' in datos) datos.gastos = parseNumero(datos.gastos);
    if ('precio' in datos) datos.pagado = estaPagado({ ...pedido, precio: datos.precio });
    if (datos.estado === RECHAZADO && !pedido.motivoRechazo) datos.motivoRechazo = MOTIVO_POR_DEFECTO;
    return guardar(() => actualizarPedido(pedido.id, datos), 'Pedido actualizado', 'No se pudo actualizar el pedido');
  }, [guardar]);

  const acciones = useMemo(() => ({
    cambiarEstado: (pedido, estado) => guardar(
      () => actualizarPedido(pedido.id, {
        estado,
        ...(estado === RECHAZADO && !pedido.motivoRechazo ? { motivoRechazo: MOTIVO_POR_DEFECTO } : {})
      }),
      'Estado actualizado', 'No se pudo actualizar el estado'
    ),
    aceptar: (pedido) => guardar(
      () => actualizarPedido(pedido.id, { estado: ELIGIENDO }),
      'Solicitud aceptada', 'No se pudo aceptar la solicitud'
    ),
    rechazar: (id, motivo) => guardar(
      () => actualizarPedido(id, {
        estado: RECHAZADO, ocultoDashboard: false,
        motivoRechazo: motivo?.trim() || 'No disponible para confeccionar en este momento.'
      }),
      'Pedido rechazado y guardado en el historial', 'No se pudo rechazar el pedido'
    ),
    ocultar: (id) => guardar(
      () => actualizarPedido(id, { ocultoDashboard: true }),
      'Pedido quitado del inicio (queda en el historial)', 'No se pudo archivar el pedido'
    ),
    restaurar: (id) => guardar(
      () => actualizarPedido(id, { ocultoDashboard: false }),
      'Pedido restaurado', 'No se pudo restaurar el pedido'
    ),
    borrar: (id) => guardar(() => borrarPedido(id), 'Pedido eliminado', 'No se pudo eliminar el pedido'),
    // Usa la asignación de la calculadora: precio y costos, sin tocar el resto.
    asignarPrecio: (pedido, { precio, materiales, manoObra }) => guardar(
      () => actualizarPedido(pedido.id, {
        precio, materialesCosto: materiales, manoObraCosto: manoObra, gastos: materiales,
        pagado: estaPagado({ ...pedido, precio })
      }),
      'Precio asignado', 'No se pudo asignar el precio'
    ),
    quitarFoto: (pedido, url) => guardar(() => quitarFoto(pedido, url), 'Foto eliminada', 'No se pudo eliminar la foto')
  }), [guardar]);

  const anadirFoto = useCallback(async (pedido, archivo) => {
    if (!archivo) return false;
    try {
      const url = await subirOEncolarFoto(archivo, {
        coleccion: 'pedidos', documentoId: pedido.id, campo: 'fotos', agregar: true
      });
      if (!url) {
        mostrarToast('Foto guardada en este equipo. Se sube cuando haya conexión.');
        return true;
      }
      return guardar(() => agregarFoto(pedido, url), 'Foto agregada', 'No se pudo agregar la foto');
    } catch (error) {
      console.error(error);
      mostrarToast(`No se pudo agregar la foto: ${error.message}`, 'error');
      return false;
    }
  }, [guardar, mostrarToast, subirOEncolarFoto]);

  return useMemo(() => ({ crear, editar, anadirFoto, ...acciones }), [crear, editar, anadirFoto, acciones]);
}
