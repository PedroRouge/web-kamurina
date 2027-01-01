import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const subir = vi.fn();
const actualizar = vi.fn(() => Promise.resolve());
let existe = true;

vi.mock('../../src/services/firebase', () => ({ auth: { currentUser: { uid: 'duena' } }, db: {} }));
vi.mock('../../src/services/cloudinary', () => ({ subirACloudinary: (...a) => subir(...a) }));
vi.mock('firebase/firestore', () => ({
  arrayUnion: (...v) => ({ union: v }),
  doc: () => ({}),
  getDoc: async () => ({ exists: () => existe, data: () => ({ foto: 'vieja' }) }),
  updateDoc: (...a) => actualizar(...a)
}));

let cola;
beforeAll(async () => {
  vi.stubGlobal('navigator', { onLine: true });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  cola = await import('../../src/services/offlinePhotos');
});

describe('cola de fotos', () => {
  it('no descarta tras muchos fallos y la marca con error', async () => {
    subir.mockRejectedValue(new Error('sin servicio'));
    await cola.encolarFoto({ archivo: 'x', coleccion: 'pedidos', documentoId: 'p1', campo: 'fotos', agregar: true });
    for (let i = 0; i < 8; i++) await cola.sincronizarFotosManualmente();
    expect(await cola.obtenerEstadoCola()).toEqual({ pendientes: 1, conError: 1, huerfanas: 0 });
  });

  it('sin documento destino la conserva y no vuelve a subirla', async () => {
    subir.mockReset();
    subir.mockResolvedValue('url-nueva');
    existe = false;
    await cola.sincronizarFotosManualmente();
    await cola.sincronizarFotosManualmente();
    expect(subir).toHaveBeenCalledTimes(1);
    expect((await cola.obtenerEstadoCola()).pendientes).toBe(1);
  });

  it('al aparecer el documento usa arrayUnion conservando la foto legada', async () => {
    existe = true;
    await expect(cola.sincronizarFotosManualmente()).resolves.toBe(1);
    expect(subir).toHaveBeenCalledTimes(1);
    expect(actualizar.mock.calls.at(-1)[1]).toEqual({ fotos: { union: ['vieja', 'url-nueva'] } });
    expect((await cola.obtenerEstadoCola()).pendientes).toBe(0);
  });

  it('descarta solo las que quedaron sin destino', async () => {
    existe = false;
    await cola.encolarFoto({ archivo: 'x', coleccion: 'telas', documentoId: 'borrada' });
    await cola.sincronizarFotosManualmente();
    expect((await cola.obtenerEstadoCola()).huerfanas).toBe(1);
    await expect(cola.descartarHuerfanas()).resolves.toBe(1);
    expect((await cola.obtenerEstadoCola()).pendientes).toBe(0);
  });

  it('dos reemplazos de la misma foto quedan en orden de llegada', async () => {
    existe = true;
    actualizar.mockClear();
    const ids = ['ffffffff-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000'];
    const uuid = vi.spyOn(crypto, 'randomUUID').mockImplementation(() => ids.shift());
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1000);
    await cola.encolarFoto({ archivo: 'primera', coleccion: 'telas', documentoId: 't1' });
    vi.setSystemTime(2000);
    await cola.encolarFoto({ archivo: 'segunda', coleccion: 'telas', documentoId: 't1' });
    uuid.mockRestore();
    vi.useRealTimers();
    subir.mockImplementation(async (archivo) => `url-${archivo}`);
    await cola.sincronizarFotosManualmente();
    expect(actualizar.mock.calls.map((c) => c[1].foto)).toEqual(['url-primera', 'url-segunda']);
  });
});
