import { arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { subirACloudinary } from './cloudinary';
import { escribir } from './escritura';

const DB_NAME = 'atelier-offline-db';
const STORE_NAME = 'pending-photos';
const CANDADO = 'kamurina-fotos';
// Las fotos NUNCA se descartan: tras varios fallos quedan marcadas con error y se reintentan con espera creciente.
const INTENTOS_PARA_ERROR = 5;
const ESPERA_BASE_MS = 30000;
const ESPERA_MAXIMA_MS = 60 * 60 * 1000;
const PERIODO_REVISION_MS = 60 * 1000;
const ESPERA_ESCRITURA_MS = 15000;

const listenersCola = new Set();
let procesando = false;

const tieneError = (foto) => (foto.reintentos || 0) >= INTENTOS_PARA_ERROR;

export const obtenerEstadoCola = async () => {
  try {
    const fotos = await readPendingPhotos();
    return { pendientes: fotos.length, conError: fotos.filter(tieneError).length };
  } catch {
    return { pendientes: 0, conError: 0 };
  }
};

/** @param {(estado:{pendientes:number, conError:number}) => void} callback */
export const suscribirEstadoCola = (callback) => {
  listenersCola.add(callback);
  obtenerEstadoCola().then(callback).catch(() => {});
  return () => {
    listenersCola.delete(callback);
  };
};

const notificarCambioCola = async () => {
  const estado = await obtenerEstadoCola();
  listenersCola.forEach(cb => {
    try { cb(estado); } catch (e) { console.error(e); }
  });
};

const openDatabase = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const readPendingPhotos = async () => {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const removePendingPhoto = async (id) => {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).delete(id);
    request.onsuccess = () => {
      resolve();
      notificarCambioCola();
    };
    request.onerror = () => reject(request.error);
  });
};

const updatePendingPhoto = async (photo) => {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(photo);
    request.onsuccess = () => {
      resolve();
      notificarCambioCola();
    };
    request.onerror = () => reject(request.error);
  });
};

export const encolarFoto = async ({ archivo, coleccion, documentoId, campo = 'foto', agregar = false }) => {
  if (!archivo) return;
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put({
      id: crypto.randomUUID(),
      archivo,
      coleccion,
      documentoId,
      campo,
      agregar,
      reintentos: 0,
      timestamp: Date.now()
    });
    request.onsuccess = () => {
      resolve();
      notificarCambioCola();
    };
    request.onerror = () => reject(request.error);
  });
};

/** Devuelve false si el documento todavía no existe: la foto se conserva. */
const asociarFoto = async (foto, url) => {
  const referencia = doc(db, foto.coleccion, String(foto.documentoId));
  const snapshot = await getDoc(referencia);
  if (!snapshot.exists()) return { estado: 'huerfana' };

  const datos = snapshot.data();
  let cambios;
  if (foto.agregar) {
    // arrayUnion: no pisa fotos agregadas desde otro dispositivo.
    const legado = foto.campo === 'fotos' && !Array.isArray(datos.fotos) && datos.foto ? [datos.foto] : [];
    cambios = { [foto.campo]: arrayUnion(...legado, url) };
    if (foto.campo === 'fotos' && !datos.foto) cambios.foto = url;
  } else {
    cambios = { [foto.campo]: url };
  }
  const resultado = await escribir(updateDoc(referencia, cambios), { esperaMs: ESPERA_ESCRITURA_MS });
  return { estado: resultado };
};

const marcarFallo = (foto, motivo) => {
  const reintentos = (foto.reintentos || 0) + 1;
  const espera = Math.min(ESPERA_BASE_MS * 2 ** (reintentos - 1), ESPERA_MAXIMA_MS);
  return updatePendingPhoto({ ...foto, reintentos, ultimoError: motivo, proximoIntento: Date.now() + espera });
};

const recorrerCola = async (forzar) => {
  let procesadas = 0;
  const pendientes = await readPendingPhotos();
  for (const original of pendientes) {
    if (!auth.currentUser || !navigator.onLine) break;
    if (!forzar && original.proximoIntento > Date.now()) continue;

    let foto = original;
    try {
      if (!foto.urlSubida) {
        const url = await subirACloudinary(foto.archivo);
        // Se guarda antes de tocar Firestore: si algo falla después, no se vuelve a subir.
        foto = { ...foto, urlSubida: url };
        await updatePendingPhoto(foto);
      }
      const { estado } = await asociarFoto(foto, foto.urlSubida);
      if (estado === 'confirmado') {
        await removePendingPhoto(foto.id);
        procesadas++;
      } else if (estado === 'huerfana') {
        await marcarFallo(foto, 'El registro de destino no existe');
      }
      // 'pendiente': queda en cola; repetir arrayUnion/update es inofensivo.
    } catch (error) {
      console.error('Error procesando foto pendiente:', error);
      await marcarFallo(foto, error?.message || 'Error desconocido');
    }
  }
  return procesadas;
};

/**
 * Sube lo encolado. Solo con sesión iniciada y un proceso a la vez (entre pestañas, con navigator.locks).
 * @param {{forzar?:boolean}} opciones forzar: ignora la espera entre reintentos
 */
export const procesarColaFotos = async ({ forzar = false } = {}) => {
  if (!navigator.onLine || !auth.currentUser || procesando) return 0;
  procesando = true;
  try {
    if (navigator.locks) {
      return await navigator.locks.request(CANDADO, { ifAvailable: true }, (candado) => (candado ? recorrerCola(forzar) : 0));
    }
    return await recorrerCola(forzar);
  } catch (err) {
    console.error('Error al procesar cola de fotos:', err);
    return 0;
  } finally {
    procesando = false;
  }
};

export const sincronizarFotosManualmente = () => procesarColaFotos({ forzar: true });

/** Iniciar solo con sesión 'admin'. */
export const iniciarProcesadorDeFotos = (onFotosSincronizadas) => {
  const procesar = async () => {
    const count = await procesarColaFotos();
    if (count > 0 && typeof onFotosSincronizadas === 'function') {
      onFotosSincronizadas(count);
    }
  };

  window.addEventListener('online', procesar);
  const intervalo = setInterval(procesar, PERIODO_REVISION_MS);
  procesar();
  return () => {
    window.removeEventListener('online', procesar);
    clearInterval(intervalo);
  };
};
