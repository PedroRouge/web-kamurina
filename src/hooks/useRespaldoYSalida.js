import { useCallback } from 'react';
import { cerrarSesion } from '../services/auth';
import { descargarRespaldo, exportarDatos } from '../services/exportar';
import { olvidarNavegacion } from './navegacionEstado';

/** Exportar el respaldo y salir avisando si quedan cambios sin sincronizar. */
export function useRespaldoYSalida({ mostrarToast, pedirConfirmacion }) {
  const exportar = useCallback(async () => {
    try {
      mostrarToast('Preparando respaldo...');
      const respaldo = await exportarDatos();
      descargarRespaldo(respaldo);
      mostrarToast(respaldo.desdeCache ? 'Respaldo descargado SIN conexión: puede estar incompleto' : 'Respaldo descargado');
    } catch (error) {
      console.error('Error al exportar:', error);
      mostrarToast('No se pudo exportar los datos');
    }
  }, [mostrarToast]);

  const salir = useCallback(async function intentar(forzar = false) {
    try {
      const resultado = await cerrarSesion({ forzar });
      if (resultado.ok) {
        olvidarNavegacion();
        return;
      }
      pedirConfirmacion({
        text: resultado.motivo === 'otra-pestana'
          ? 'La app está abierta en otra pestaña. Cerrala antes de salir. Si salís igual, podrían perderse cambios sin sincronizar.'
          : 'Hay cambios sin sincronizar. Si salís ahora se pierden. ¿Salir igual?',
        confirmText: 'Salir igual',
        action: () => intentar(true)
      });
    } catch (error) {
      console.error('Error al salir:', error);
      mostrarToast('No se pudo cerrar sesión');
    }
  }, [mostrarToast, pedirConfirmacion]);

  return { exportar, salir };
}
