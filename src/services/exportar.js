import { collection, getDocsFromCache, getDocsFromServer } from 'firebase/firestore';
import { db } from './firebase';

export const COLECCIONES_EXPORTABLES = ['clientes', 'pedidos', 'telas', 'avios', 'arreglos'];

const ESPERA_SERVIDOR_MS = 10000;

const conLimite = (promesa, ms) => {
  let temporizador;
  const limite = new Promise((_, reject) => {
    temporizador = setTimeout(() => reject(new Error('Sin respuesta del servidor')), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
};

const leerColeccion = async (nombre) => {
  const referencia = collection(db, nombre);
  try {
    return { snapshot: await conLimite(getDocsFromServer(referencia), ESPERA_SERVIDOR_MS), desdeCache: false };
  } catch (error) {
    // Sin permiso no se cae a la caché: sería un respaldo engañoso.
    if (error?.code === 'permission-denied') throw error;
    return { snapshot: await getDocsFromCache(referencia), desdeCache: true };
  }
};

const fechaLocal = (fecha) => [
  fecha.getFullYear(),
  String(fecha.getMonth() + 1).padStart(2, '0'),
  String(fecha.getDate()).padStart(2, '0')
].join('-');

/**
 * Arma un respaldo JSON de las colecciones del taller.
 * @returns {Promise<{nombre:string, blob:Blob, desdeCache:boolean, conteos:Object<string,number>}>}
 */
export const exportarDatos = async () => {
  const lecturas = await Promise.all(COLECCIONES_EXPORTABLES.map(leerColeccion));
  const datos = {};
  const conteos = {};
  lecturas.forEach(({ snapshot }, i) => {
    const nombre = COLECCIONES_EXPORTABLES[i];
    datos[nombre] = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
    conteos[nombre] = datos[nombre].length;
  });
  const desdeCache = lecturas.some((l) => l.desdeCache);
  const ahora = new Date();
  const contenido = { generado: ahora.toISOString(), desdeCache, conteos, datos };
  return {
    nombre: `kamurina-respaldo-${fechaLocal(ahora)}.json`,
    blob: new Blob([JSON.stringify(contenido, null, 2)], { type: 'application/json' }),
    desdeCache,
    conteos
  };
};

/** Descarga en el navegador el resultado de exportarDatos(). */
export const descargarRespaldo = ({ nombre, blob }) => {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
