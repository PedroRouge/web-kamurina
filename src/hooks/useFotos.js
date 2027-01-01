import { useCallback, useEffect, useState } from 'react';
import { subirACloudinary } from '../services/cloudinary';
import {
  descartarHuerfanas, encolarFoto, iniciarProcesadorDeFotos, sincronizarFotosManualmente, suscribirEstadoCola
} from '../services/offlinePhotos';

/** Cola de fotos pendientes y subida (con encolado si no hay red). */
export function useFotos(mostrarToast) {
  const [cola, setCola] = useState({ pendientes: 0, conError: 0, huerfanas: 0 });

  useEffect(() => suscribirEstadoCola(setCola), []);
  useEffect(() => iniciarProcesadorDeFotos((cantidad) => mostrarToast(`${cantidad} foto(s) sincronizada(s)`)), [mostrarToast]);

  /** @returns {Promise<string>} URL subida, o '' si quedó encolada (o no había archivo) */
  const subirOEncolarFoto = useCallback(async (archivo, destino) => {
    if (!archivo || archivo.size === 0) return '';
    if (!navigator.onLine) {
      await encolarFoto({ archivo, ...destino });
      return '';
    }
    try {
      return await subirACloudinary(archivo);
    } catch (error) {
      if (error instanceof TypeError || error.reintentable || !navigator.onLine) {
        await encolarFoto({ archivo, ...destino });
        return '';
      }
      throw error;
    }
  }, []);

  const sincronizar = useCallback(async () => {
    mostrarToast('Sincronizando fotos pendientes...');
    const total = await sincronizarFotosManualmente();
    mostrarToast(total > 0 ? `${total} foto(s) sincronizada(s)` : 'Todavía no se pudieron subir. Se reintentan solas.');
  }, [mostrarToast]);

  const descartar = useCallback(async () => {
    try {
      mostrarToast(`${await descartarHuerfanas()} foto(s) descartada(s)`);
    } catch (error) {
      console.error('Error al descartar fotos:', error);
      mostrarToast('No se pudieron descartar las fotos. Probá de nuevo.', 'error');
    }
  }, [mostrarToast]);

  return { cola, subirOEncolarFoto, sincronizar, descartar };
}
