// Servicios reales contra el emulador (modo test => config demo-kamurina, nunca producción).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { doc, getDoc } from 'firebase/firestore';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { sembrar, ADMIN_PRUEBA, AJENA_PRUEBA } from '../../scripts/seed-emulador.mjs';
import { app, db } from '../../src/services/firebase';
import { iniciarSesion, observarSesion, cerrarSesion } from '../../src/services/auth';
import * as repos from '../../src/services/repos';
import { exportarDatos } from '../../src/services/exportar';
import { subirACloudinary } from '../../src/services/cloudinary';

const esperarEstado = (estado) => new Promise((resolve) => {
  let cancelar;
  cancelar = observarSesion((s) => {
    if (s.estado === estado) {
      queueMicrotask(() => cancelar?.());
      resolve(s);
    }
  });
});

const leer = async (c, id) => (await getDoc(doc(db, c, id))).data();

beforeAll(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const entorno = await initializeTestEnvironment({ projectId: 'demo-kamurina', firestore: { host: '127.0.0.1', port: 8189 } });
  await entorno.clearFirestore();
  await entorno.cleanup();
  await sembrar();
});

describe('servicios contra el emulador', () => {
  it('usa el proyecto demo', () => {
    expect(app.options.projectId).toBe('demo-kamurina');
  });

  it('credenciales inválidas: rechaza', async () => {
    await expect(iniciarSesion(ADMIN_PRUEBA.email, 'mala-clave')).rejects.toMatchObject({ code: expect.stringContaining('auth/') });
  });

  it('sin sesión no se puede leer ni escribir', async () => {
    await expect(repos.crearCliente({ id: 'z', nombre: 'Z' })).rejects.toMatchObject({ code: 'permission-denied' });
    await expect(exportarDatos()).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('cuenta sin rol: estado sin-permiso y escritura denegada', async () => {
    await iniciarSesion(AJENA_PRUEBA.email, AJENA_PRUEBA.password);
    await esperarEstado('sin-permiso');
    await expect(repos.borrarPedido('PED-001')).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('admin: estado admin', async () => {
    await iniciarSesion(ADMIN_PRUEBA.email, ADMIN_PRUEBA.password);
    await esperarEstado('admin');
  });

  it('suscribir entrega la lista y los metadatos', async () => {
    const [lista, meta] = await new Promise((resolve, reject) => {
      let cancelar;
      cancelar = repos.suscribir('clientes', (l, m) => {
        if (!m.desdeCache) { queueMicrotask(() => cancelar()); resolve([l, m]); }
      }, reject);
    });
    expect(lista.map((c) => c.id).sort()).toEqual(['c-ana', 'c-mariana']);
    expect(meta.hayPendientes).toBe(false);
  });

  it('pagos: no pisa los existentes, no duplica y quita el original', async () => {
    const pago = { id: 'pg-2', monto: 1000, metodo: 'Efectivo', fecha: '29/12/2026', fechaISO: '2026-12-29', ts: 1 };
    await repos.agregarPago('pedidos', 'PED-001', pago, false);
    await repos.agregarPago('pedidos', 'PED-001', pago, false);
    expect((await leer('pedidos', 'PED-001')).pagos.map((p) => p.id)).toEqual(['pg-1', 'pg-2']);
    await repos.quitarPago('pedidos', 'PED-001', pago, false);
    expect((await leer('pedidos', 'PED-001')).pagos.map((p) => p.id)).toEqual(['pg-1']);
    expect(() => repos.agregarPago('pedidos', 'PED-001', { id: 'x', monto: -1 }, false)).toThrow('Pago inválido');
  });

  it('actualizar es parcial y rechaza pagos/fotos', async () => {
    await repos.actualizarPedido('PED-001', { id: 'otro', prenda: 'Vestido largo', tela: undefined });
    const p = await leer('pedidos', 'PED-001');
    expect(p).toMatchObject({ id: 'PED-001', prenda: 'Vestido largo', tela: 'Lino crudo', precio: 120000 });
    expect(() => repos.actualizarPedido('PED-001', { pagos: [] })).toThrow();
    await expect(repos.actualizarPedido('no-existe', { prenda: 'x' })).rejects.toMatchObject({ code: 'not-found' });
  });

  it('fotos: conserva la legada y quita de a una', async () => {
    await repos.crearPedido({ id: 'leg', foto: 'vieja' });
    await repos.agregarFoto({ id: 'leg', foto: 'vieja' }, 'nueva');
    expect(await leer('pedidos', 'leg')).toMatchObject({ foto: 'vieja', fotos: ['vieja', 'nueva'] });
    await repos.quitarFoto({ id: 'leg', foto: 'vieja', fotos: ['vieja', 'nueva'] }, 'vieja');
    expect(await leer('pedidos', 'leg')).toMatchObject({ foto: 'nueva', fotos: ['nueva'] });
  });

  it('clientas: crear con pedido, renombrar, vincular, archivar y restaurar', async () => {
    await repos.crearPedidoConCliente({ id: 'p9', clienteId: 'c9', cliente: 'Eva' }, { id: 'c9', nombre: 'Eva' });
    await repos.renombrarCliente({ id: 'c9' }, 'Eva Ruiz', ['p9']);
    expect((await leer('pedidos', 'p9')).cliente).toBe('Eva Ruiz');
    await repos.vincularPedido('p-2', 'c-ana');
    expect((await leer('pedidos', 'p-2')).clienteId).toBe('c-ana');
    await repos.archivarCliente('c9');
    expect((await leer('clientes', 'c9')).archivado).toBe(true);
    await repos.restaurarCliente('c9');
    const c = await leer('clientes', 'c9');
    expect(c.archivado).toBe(false);
    expect(c.archivadoEn).toBeUndefined();
  });

  it('exporta las 5 colecciones', async () => {
    const r = await exportarDatos();
    expect(r.nombre).toMatch(/^kamurina-respaldo-\d{4}-\d{2}-\d{2}\.json$/);
    expect(r.desdeCache).toBe(false);
    expect(Object.keys(r.conteos)).toEqual(['clientes', 'pedidos', 'telas', 'avios', 'arreglos']);
    expect(JSON.parse(await r.blob.text()).datos.clientes).toHaveLength(3);
  });

  it('Cloudinary simulado sin red; rechaza lo que no es imagen', async () => {
    const red = vi.spyOn(globalThis, 'fetch');
    await expect(subirACloudinary(new Blob(['x'], { type: 'image/png' }))).resolves.toMatch(/^data:image\//);
    await expect(subirACloudinary(new Blob(['x'], { type: 'text/html' }))).rejects.toThrow('imagen válida');
    expect(red).not.toHaveBeenCalled();
    red.mockRestore();
  });

  it('cerrar sesión responde ok', async () => {
    await expect(cerrarSesion()).resolves.toEqual({ ok: true });
  });
});
