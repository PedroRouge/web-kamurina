import { describe, expect, it } from 'vitest';
import { estaPagado, saldo, totalPagado, validarPago } from '../../src/domain/pagos';

const item = { precio: 120000, pagos: [{ monto: 40000 }, { monto: '10.000' }] };

describe('pagos', () => {
  it('total y saldo', () => {
    expect(totalPagado(item)).toBe(50000);
    expect(saldo(item)).toBe(70000);
    expect(estaPagado(item)).toBe(false);
  });
  it('pagado se deriva del precio actual', () => {
    expect(estaPagado({ precio: 50000, pagado: false, pagos: item.pagos })).toBe(true);
    expect(estaPagado({ precio: 90000, pagado: true, pagos: item.pagos })).toBe(false);
    expect(estaPagado({ precio: 0, pagos: [] })).toBe(false);
  });
  it.each([
    [item, 0, 'monto'], [item, NaN, 'monto'], [{ precio: 0 }, 100, 'sin-precio'],
    [{ precio: 100, pagos: [{ monto: 100 }] }, 1, 'sin-saldo'], [item, 70001, 'excede']
  ])('rechaza %#', (i, monto, motivo) => expect(validarPago(i, monto)).toEqual({ ok: false, motivo }));
  it('acepta el saldo exacto', () => expect(validarPago(item, 70000)).toEqual({ ok: true }));
});
