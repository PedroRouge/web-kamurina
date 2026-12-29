import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';

const COLECCIONES = ['clientes', 'pedidos', 'telas', 'avios', 'arreglos'];
let entorno;

beforeAll(async () => {
  entorno = await initializeTestEnvironment({
    projectId: 'demo-kamurina-reglas',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8189 }
  });
});
afterAll(() => entorno.cleanup());

beforeEach(async () => {
  await entorno.clearFirestore();
  await entorno.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'usuarios_roles', 'duena'), { rol: 'admin' });
    await setDoc(doc(db, 'usuarios_roles', 'empleada'), { rol: 'cliente' });
    await setDoc(doc(db, 'usuarios_roles', 'sincampo'), { email: 'x@y.test' });
    for (const c of COLECCIONES) await setDoc(doc(db, c, 'x'), { id: 'x' });
  });
});

const como = (uid, token) => (uid ? entorno.authenticatedContext(uid, token) : entorno.unauthenticatedContext()).firestore();

describe('admin', () => {
  it.each(COLECCIONES)('lee, crea, edita y borra en %s', async (c) => {
    const db = como('duena');
    await assertSucceeds(getDocs(collection(db, c)));
    await assertSucceeds(setDoc(doc(db, c, 'nuevo'), { a: 1 }));
    await assertSucceeds(updateDoc(doc(db, c, 'x'), { a: 2 }));
    await assertSucceeds(deleteDoc(doc(db, c, 'x')));
  });

  it('lee su propio rol pero no puede escribirlo ni leer otros', async () => {
    const db = como('duena');
    await assertSucceeds(getDoc(doc(db, 'usuarios_roles', 'duena')));
    await assertFails(setDoc(doc(db, 'usuarios_roles', 'duena'), { rol: 'admin' }));
    await assertFails(getDoc(doc(db, 'usuarios_roles', 'empleada')));
    await assertFails(getDocs(collection(db, 'usuarios_roles')));
  });

  it('no accede a colecciones no declaradas', async () => {
    await assertFails(setDoc(doc(como('duena'), 'otra', 'x'), { a: 1 }));
  });
});

describe.each([
  ['anónimo', null],
  ['cuenta sin rol', 'extrano'],
  ['rol distinto de admin', 'empleada'],
  ['documento sin campo rol', 'sincampo']
])('%s', (_nombre, uid) => {
  it.each(COLECCIONES)('no lee ni escribe %s', async (c) => {
    const db = como(uid);
    await assertFails(getDocs(collection(db, c)));
    await assertFails(getDoc(doc(db, c, 'x')));
    await assertFails(setDoc(doc(db, c, 'nuevo'), { a: 1 }));
    await assertFails(updateDoc(doc(db, c, 'x'), { a: 2 }));
    await assertFails(deleteDoc(doc(db, c, 'x')));
  });
});

describe('el correo reservado ya no da privilegios', () => {
  it('ni lee datos ni puede autoasignarse el rol, aun con email verificado', async () => {
    const db = como('impostor', { email: 'pedrorouge2022@gmail.com', email_verified: true });
    await assertFails(getDocs(collection(db, 'clientes')));
    await assertFails(setDoc(doc(db, 'usuarios_roles', 'impostor'), { rol: 'admin' }));
  });
});
