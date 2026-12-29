import { useMemo } from 'react';
import {
  actualizarAvio, actualizarTela, borrarAvio, borrarTela, crearAvio, crearTela
} from '../../services/repos';
import { parseNumero } from '../../domain/numeros';
import { guardarConAviso, mensajeDeError } from '../mensajes';

const REPOS = {
  telas: { crear: crearTela, actualizar: actualizarTela, borrar: borrarTela, nombre: 'Tela', guardado: 'guardada', eliminado: 'eliminada', fallo: 'la tela' },
  avios: { crear: crearAvio, actualizar: actualizarAvio, borrar: borrarAvio, nombre: 'Avío', guardado: 'guardado', eliminado: 'eliminado', fallo: 'el avío' }
};

export function useCatalogo({ mostrarToast, subirOEncolarFoto }) {
  return useMemo(() => {
    const acciones = (coleccion) => {
      const repo = REPOS[coleccion];
      const guardar = (operacion, exito, verbo) =>
        guardarConAviso(mostrarToast, operacion, exito, `No se pudo ${verbo} ${repo.fallo}`);

      const conFoto = async (archivo, id, escribirCon) => {
        const url = await subirOEncolarFoto(archivo, { coleccion, documentoId: id });
        return escribirCon(url);
      };

      const normalizar = (datos) => ('precio' in datos ? { ...datos, precio: parseNumero(datos.precio) } : datos);

      return {
        /** @param {object} datos incluye `id` fijado al abrir el formulario */
        crear: (datos, archivo) => guardar(
          () => conFoto(archivo, datos.id, (foto) => repo.crear({ ...normalizar(datos), foto })),
          `${repo.nombre} ${repo.guardado}`, 'guardar'
        ),
        /** @param {object} cambios solo los campos modificados */
        editar: (id, cambios, archivo) => guardar(
          () => conFoto(archivo, id, (foto) => repo.actualizar(id, { ...normalizar(cambios), ...(foto ? { foto } : {}) })),
          'Cambios guardados', 'actualizar'
        ),
        borrar: async (id) => {
          try {
            await repo.borrar(id);
            mostrarToast(`${repo.nombre} ${repo.eliminado}`, 'exito');
          } catch (error) {
            console.error(error);
            mostrarToast(mensajeDeError(error, `No se pudo eliminar ${repo.fallo}`), 'error');
          }
        }
      };
    };
    return { telas: acciones('telas'), avios: acciones('avios') };
  }, [mostrarToast, subirOEncolarFoto]);
}
