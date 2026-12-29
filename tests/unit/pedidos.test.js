import { describe, expect, it } from 'vitest';
import {
  camposCambiados, construirPedido, estaAtrasado, numeroVisible, ordenarPorUrgencia, validarPedido
} from '../../src/domain/pedidos';
import { calcularPresupuesto } from '../../src/domain/presupuesto';
import { ESTADOS } from '../../src/constants/estados';

describe('pedidos', () => {
  it('hay 7 estados', () => expect(ESTADOS).toHaveLength(7));

  it('camposCambiados compara contra los valores de apertura', () => {
    expect(camposCambiados({ a: '1', b: '2', m: { x: 1 } }, { a: '1', b: '3', m: { x: 1 } })).toEqual({ b: '3' });
  });

  it('urgencia: atrasados primero, sin fecha después, terminados al final', () => {
    const p = [
      { id: 'fin', entrega: '2026-12-01', estado: 'Entregado con éxito', createdAt: 9 },
      { id: 'sin', entrega: '', estado: 'Eligiendo telas', createdAt: 8 },
      { id: 'fut', entrega: '2027-01-10', estado: 'Eligiendo telas', createdAt: 1 },
      { id: 'atr', entrega: '2026-12-20', estado: 'Eligiendo telas', createdAt: 2 }
    ];
    expect(ordenarPorUrgencia(p).map((x) => x.id)).toEqual(['atr', 'fut', 'sin', 'fin']);
    expect(estaAtrasado(p[3], '2026-12-29')).toBe(true);
    expect(estaAtrasado(p[0], '2026-12-29')).toBe(false);
  });

  it('número visible con fallback al id', () => {
    expect(numeroVisible({ id: 'PED-001' })).toBe('PED-001');
    expect(numeroVisible({ id: 'u', numero: 'PED-261229-AB12' })).toBe('PED-261229-AB12');
  });

  const form = { prenda: ' Saco ', precio: '15.000', sena: '5.000', metodo: 'Efectivo', entrega: '2027-01-02', tela: '', descripcionDetalle: '' };
  const cliente = { id: 'c1', nombre: 'Ana', telefono: '3435550001' };
  const ids = { id: 'abcd1234-0000-0000-0000-000000000000', pagoId: 'pg', ahora: new Date(2026, 11, 29, 10) };

  it('arma el pedido con precio, número y seña como pago', () => {
    const p = construirPedido(form, cliente, ids);
    expect(p).toMatchObject({ id: ids.id, numero: 'PED-261229-ABCD', clienteId: 'c1', cliente: 'Ana', prenda: 'Saco', precio: 15000, pagado: false, estado: 'Eligiendo telas' });
    expect(p.pagos).toEqual([{ id: 'pg', monto: 5000, metodo: 'Efectivo', fecha: '29/12/2026', fechaISO: '2026-12-29', ts: ids.ahora.getTime() }]);
  });

  it('valida prenda y seña', () => {
    expect(validarPedido(form)).toBeNull();
    expect(validarPedido({ ...form, prenda: ' ' })).toMatch(/prenda/i);
    expect(validarPedido({ ...form, sena: '20.000' })).toMatch(/seña/i);
    expect(validarPedido({ ...form, precio: '', sena: '10' })).toMatch(/precio/i);
    expect(validarPedido({ ...form, precio: 'quince' })).toMatch(/precio/i);
  });
});

describe('calculadora', () => {
  it('lee miles en dinero y decimales en medidas', () => {
    expect(calcularPresupuesto({ cm: '150', costoMetro: '8.500', avios: '1.000', horas: '2,5', valorHora: '4.000', margen: '10', precioPersonalizado: '' }))
      .toEqual({ materiales: 13750, manoObra: 10000, costoTotal: 23750, precioFinal: 26125, gananciaNeta: 12375 });
  });
  it('vacía da 0 y el precio personalizado manda', () => {
    expect(calcularPresupuesto({}).precioFinal).toBe(0);
    expect(calcularPresupuesto({ precioPersonalizado: '30.000' }).precioFinal).toBe(30000);
  });
});
