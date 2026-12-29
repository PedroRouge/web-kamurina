import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { escribir } from '../escritura';

export const referencia = (coleccion, id) => {
  if (!id) throw new Error(`Falta el id (${coleccion})`);
  return doc(db, coleccion, String(id));
};

// updateDoc rechaza undefined, y el id es la clave del documento: no se reescribe.
export const limpiar = (datos) => Object.fromEntries(
  Object.entries(datos).filter(([clave, valor]) => clave !== 'id' && valor !== undefined)
);

/**
 * @param {string} coleccion
 * @param {(lista:object[], meta:{hayPendientes:boolean, desdeCache:boolean}) => void} onDatos
 * @param {(error:Error) => void} onError  tras un error la suscripción termina: volver a suscribir
 * @returns {() => void}
 */
export const suscribir = (coleccion, onDatos, onError) => onSnapshot(
  collection(db, coleccion),
  { includeMetadataChanges: true },
  (snapshot) => onDatos(
    snapshot.docs.map((d) => ({ ...d.data(), id: d.id })),
    { hayPendientes: snapshot.metadata.hasPendingWrites, desdeCache: snapshot.metadata.fromCache }
  ),
  onError
);

/** Documento nuevo. El id viene del formulario: reintentar escribe el mismo documento. */
export const crear = (coleccion, datos) =>
  escribir(setDoc(referencia(coleccion, datos?.id), datos));

/** Actualización parcial: solo los campos recibidos. */
export const actualizar = (coleccion, id, cambios) => {
  const limpios = limpiar(cambios);
  if (Object.keys(limpios).length === 0) return Promise.resolve('confirmado');
  return escribir(updateDoc(referencia(coleccion, id), limpios));
};

export const borrar = (coleccion, id) => escribir(deleteDoc(referencia(coleccion, id)));
