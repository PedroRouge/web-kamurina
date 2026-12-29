import { afterEach, describe, expect, it, vi } from 'vitest';
import { escribir, suscribirErroresTardios } from '../../src/services/escritura';

afterEach(() => vi.unstubAllGlobals());
const nunca = () => new Promise(() => {});

describe('escribir', () => {
  it('confirmado si resuelve antes del límite', async () => {
    await expect(escribir(Promise.resolve())).resolves.toBe('confirmado');
  });

  it('propaga el error inmediato', async () => {
    await expect(escribir(Promise.reject(new Error('denegado')))).rejects.toThrow('denegado');
  });

  it('pendiente si el servidor no responde', async () => {
    await expect(escribir(nunca(), { esperaMs: 10 })).resolves.toBe('pendiente');
  });

  it('sin red responde pendiente sin esperar', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    await expect(escribir(nunca(), { esperaMs: 60000 })).resolves.toBe('pendiente');
  });

  it('avisa un rechazo posterior a "pendiente"', async () => {
    const tardio = vi.fn();
    const global = vi.fn();
    const cancelar = suscribirErroresTardios(global);
    let fallar;
    const promesa = new Promise((_, reject) => { fallar = reject; });
    await expect(escribir(promesa, { esperaMs: 5, onErrorTardio: tardio })).resolves.toBe('pendiente');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fallar(new Error('rechazado'));
    await vi.waitFor(() => expect(tardio).toHaveBeenCalled());
    expect(global).toHaveBeenCalled();
    cancelar();
    console.error.mockRestore();
  });
});
