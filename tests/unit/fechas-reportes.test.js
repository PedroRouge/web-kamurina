import { describe, expect, it } from 'vitest';
import { fechaDePago, hoyISO, mesLocal } from '../../src/domain/fechas';
import { resumenMensual } from '../../src/domain/reportes';

const ts = (a, m, d, h = 12) => new Date(a, m - 1, d, h).getTime();

describe('fechas locales', () => {
  it('no usa UTC: las 23:30 del 31 siguen en el mismo mes', () => {
    const fin = new Date(2026, 11, 31, 23, 30);
    expect(hoyISO(fin)).toBe('2026-12-31');
    expect(mesLocal(fin.getTime())).toBe('2026-12');
    expect(mesLocal('2026-12-01')).toBe('2026-12');
  });
  it('lee pagos nuevos y legados', () => {
    expect(fechaDePago({ fechaISO: '2026-11-03', fecha: 'x' })).toBe('2026-11-03');
    expect(fechaDePago({ fecha: '1/12/2026' })).toBe('2026-12-01');
    expect(fechaDePago({ fecha: 'ayer' })).toBeNull();
  });
});

describe('resumenMensual', () => {
  const pedidos = [
    { id: 'a', createdAt: ts(2026, 11, 10), precio: 100, gastos: 20, ocultoDashboard: true,
      estado: 'Entregado con éxito', pagos: [{ monto: 40, fecha: '10/11/2026' }, { monto: 60, fechaISO: '2026-12-02' }] },
    { id: 'r', createdAt: ts(2026, 12, 1), precio: 999, estado: 'Rechazado', pagos: [] },
    { id: 's', createdAt: ts(2026, 12, 1), precio: 999, estado: 'Pendiente de Aprobación', pagos: [] },
    { id: 'l', createdAt: ts(2026, 12, 5), precio: 500, estado: 'Eligiendo telas', pagos: [{ monto: 100, fecha: '??' }] }
  ];
  const arreglos = [
    { id: 'z', creadoEn: ts(2026, 12, 3), precio: 30, estado: 'entregado' },
    { id: 'y', creadoEn: ts(2026, 12, 3), precio: 50, estado: 'activo', pagos: [{ monto: 50, fechaISO: '2026-12-03' }] }
  ];
  const r = resumenMensual(pedidos, arreglos);

  it('cobrado va al mes del pago e incluye archivados y arreglos', () => {
    expect(r['2026-11'].cobrado).toBe(40);
    expect(r['2026-12'].cobrado).toBe(60 + 100 + 50);
  });
  it('contratado sin rechazados ni pendientes, con saldo y costos', () => {
    expect(r['2026-11']).toMatchObject({ contratado: 100, costos: 20, saldo: 0, ganancia: 20 });
    expect(r['2026-12']).toMatchObject({ contratado: 580, saldo: 430, costos: 0, ganancia: 210 });
  });
  it('marca el arreglo entregado sin pago y no lo suma a cobrado', () => {
    expect(r['2026-12'].items.find((i) => i.id === 'z')).toMatchObject({ sinPagoRegistrado: true, cobrado: 0 });
  });
});

describe('resumenMensual con rechazados', () => {
  it('marca el item del pedido rechazado con seña para que pantalla y PDF coincidan', () => {
    const pagos = [{ id: 'g', monto: 5000, createdAt: new Date(2026, 11, 10).getTime() }];
    const meses = resumenMensual([{ id: 'r', estado: 'Rechazado', precio: 15000, createdAt: new Date(2026, 11, 10).getTime(), pagos }], []);
    expect(Object.values(meses)[0].items[0].rechazado).toBe(true);
  });
});
