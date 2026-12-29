import { useMemo } from 'react';
import {
  actualizarCliente, archivarCliente, crearCliente, renombrarCliente, restaurarCliente, vincularPedido
} from '../../services/repos';
import { MEDIDAS_LISTA } from '../../constants/medidas';
import { pedidoEsDeCliente } from '../../domain/clientes';
import { fusionarMedidas } from '../../domain/medidas';
import { validarTelefono } from '../../domain/telefono';
import { guardarConAviso } from '../mensajes';

const TELEFONO_INVALIDO = 'El teléfono debe tener solo números (6 a 15 dígitos).';

export function useClientes({ mostrarToast, pedidos }) {
  return useMemo(() => {
    const guardar = (operacion, exito, fallo) => guardarConAviso(mostrarToast, operacion, exito, fallo);

    return {
      /** @param {{id:string, nombre:string, telefono:string, medidas:object}} form */
      crear: async ({ id, nombre, telefono, medidas }) => {
        if (!nombre.trim()) return mostrarToast('Indicá el nombre.'), false;
        if (!validarTelefono(telefono)) return mostrarToast(TELEFONO_INVALIDO), false;
        const nuevas = Object.fromEntries(MEDIDAS_LISTA.map((m) => [m, String(medidas[m] || '').trim()]));
        return guardar(
          () => crearCliente({ id, nombre: nombre.trim(), telefono: telefono.trim(), medidas: nuevas }),
          'Clienta guardada', 'No se pudo guardar la clienta'
        );
      },

      /**
       * @param {object} cliente versión actual
       * @param {{nombre?:string, telefono?:string}} datos solo lo cambiado
       * @param {object} medidas solo las medidas cambiadas
       */
      editar: async (cliente, datos, medidas) => {
        if ('nombre' in datos && !datos.nombre.trim()) return mostrarToast('El nombre no puede quedar vacío.'), false;
        if ('telefono' in datos && !validarTelefono(datos.telefono)) return mostrarToast(TELEFONO_INVALIDO), false;
        const cambios = {};
        if ('telefono' in datos) cambios.telefono = datos.telefono.trim();
        if (Object.keys(medidas).length) cambios.medidas = fusionarMedidas(cliente.medidas, medidas);
        return guardar(async () => {
          const resultados = [];
          if (Object.keys(cambios).length) resultados.push(await actualizarCliente(cliente.id, cambios));
          if ('nombre' in datos) {
            const ids = pedidos.filter((p) => pedidoEsDeCliente(p, cliente)).map((p) => p.id);
            resultados.push(await renombrarCliente(cliente, datos.nombre, ids));
          }
          return resultados.includes('pendiente') ? 'pendiente' : 'confirmado';
        }, 'Clienta actualizada', 'No se pudo actualizar la clienta');
      },

      archivar: (cliente) => guardar(
        () => archivarCliente(cliente.id), 'Clienta archivada (sus pedidos se conservan)', 'No se pudo archivar'
      ),
      restaurar: (cliente) => guardar(
        () => restaurarCliente(cliente.id), 'Clienta restaurada', 'No se pudo restaurar'
      ),
      vincular: (pedido, cliente) => guardar(
        () => vincularPedido(pedido.id, cliente.authUid || cliente.id), 'Pedido vinculado', 'No se pudo vincular'
      )
    };
  }, [mostrarToast, pedidos]);
}
