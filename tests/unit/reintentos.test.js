import { describe, expect, it, vi } from 'vitest';
import { conReintentos } from '../../src/services/reintentos';

describe('conReintentos', () => {
  it('se recupera de un fallo pasajero', async () => {
    const op = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue('ok');
    await expect(conReintentos(op, [0, 0])).resolves.toBe('ok');
    expect(op).toHaveBeenCalledTimes(2);
  });

  it('agotados los intentos lanza el error', async () => {
    const op = vi.fn().mockRejectedValue(new Error('caído'));
    await expect(conReintentos(op, [0, 0])).rejects.toThrow('caído');
    expect(op).toHaveBeenCalledTimes(3);
  });
});
