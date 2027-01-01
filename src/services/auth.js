import { onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { clearIndexedDbPersistence, doc, getDoc, terminate, waitForPendingWrites } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import { conReintentos } from './reintentos';

// No hay registro: las cuentas y el rol se crean desde la consola de Firebase.

const CANDADO_SESION = 'kamurina-sesion';
const ESPERA_PENDIENTES_MS = 2500;
const ESPERA_LIMPIEZA_MS = 5000;

const oyentes = new Set();
let ultimoEstado = { estado: 'cargando', user: null };
let desuscribirAuth = null;
let turno = 0;
let huboSesion = false;
let cerrando = false;

const emitir = (estado, user) => {
  ultimoEstado = { estado, user };
  oyentes.forEach((cb) => cb(ultimoEstado));
};

// Cada pestaña abierta mantiene un candado compartido: permite detectar "otra pestaña" al salir.
const marcarPestana = () => {
  if (typeof navigator === 'undefined' || !navigator.locks) return;
  navigator.locks.request(CANDADO_SESION, { mode: 'shared' }, () => new Promise(() => {})).catch(() => {});
};
marcarPestana();

const hayOtrasPestanas = async () => {
  if (typeof navigator === 'undefined' || !navigator.locks?.query) return false;
  const { held = [] } = await navigator.locks.query();
  return held.filter((c) => c.name === CANDADO_SESION).length > 1;
};

const resolverRol = async (user) => {
  const miTurno = ++turno;
  emitir('cargando', user);
  try {
    // El primer ingreso puede fallar mientras la conexión se establece.
    const rol = await conReintentos(() => getDoc(doc(db, 'usuarios_roles', user.uid)));
    if (miTurno !== turno) return;
    emitir(rol.exists() && rol.data().rol === 'admin' ? 'admin' : 'sin-permiso', user);
  } catch (error) {
    if (miTurno !== turno) return;
    console.error('Error consultando rol:', error);
    emitir('error', user);
  }
};

const escuchar = () => onAuthStateChanged(auth, (user) => {
  if (user) {
    huboSesion = true;
    resolverRol(user);
    return;
  }
  turno += 1;
  // Se cerró la sesión desde otra pestaña: recargar para soltar datos en memoria.
  if (huboSesion && !cerrando && typeof window !== 'undefined') {
    window.location.reload();
    return;
  }
  emitir('anonimo', null);
}, (error) => {
  console.error('Error de autenticación:', error);
  emitir('error', null);
});

export const iniciarSesion = async (email, pass) => {
  await signInWithEmailAndPassword(auth, email, pass);
};

export const iniciarSesionGoogle = async () => {
  await signInWithPopup(auth, googleProvider);
};

/**
 * @param {(sesion:{estado:'cargando'|'anonimo'|'admin'|'sin-permiso'|'error', user:object|null}) => void} cb
 * @returns {() => void} cancelar
 */
export const observarSesion = (cb) => {
  oyentes.add(cb);
  cb(ultimoEstado);
  if (!desuscribirAuth) desuscribirAuth = escuchar();
  return () => {
    oyentes.delete(cb);
  };
};

export const reintentarRol = async () => {
  if (auth.currentUser) await resolverRol(auth.currentUser);
};

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (ultimoEstado.estado === 'error') reintentarRol();
  });
}

const sinPendientes = () => Promise.race([
  waitForPendingWrites(db).then(() => true),
  new Promise((resolve) => setTimeout(() => resolve(false), ESPERA_PENDIENTES_MS))
]);

/**
 * Sale, borra la caché local de Firestore y recarga. La cola de fotos NO se borra.
 * @returns {Promise<{ok:true}|{ok:false, motivo:'escrituras-pendientes'|'otra-pestana'}>}
 */
export const cerrarSesion = async ({ forzar = false } = {}) => {
  if (!forzar) {
    if (await hayOtrasPestanas()) return { ok: false, motivo: 'otra-pestana' };
    if (ultimoEstado.estado === 'admin' && !(await sinPendientes())) {
      return { ok: false, motivo: 'escrituras-pendientes' };
    }
  }
  cerrando = true;
  await signOut(auth);
  try {
    await terminate(db);
    await Promise.race([
      clearIndexedDbPersistence(db),
      new Promise((resolve) => setTimeout(resolve, ESPERA_LIMPIEZA_MS))
    ]);
  } catch (error) {
    console.warn('No se pudo borrar la caché local:', error);
  }
  // La instancia de Firestore quedó terminada: hay que recargar.
  if (typeof window !== 'undefined') setTimeout(() => window.location.reload(), 0);
  return { ok: true };
};
