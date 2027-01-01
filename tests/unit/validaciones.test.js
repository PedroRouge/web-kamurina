import { describe, expect, it } from 'vitest';
import { errorDeImporte } from '../../src/domain/numeros';
import { errorDePrecio } from '../../src/domain/pagos';
import { errorDeCatalogo } from '../../src/domain/catalogo';
import { normalizarArreglo } from '../../src/domain/arreglos';

describe('importes', () => {
  it('rechaza negativos y texto, admite vacío', () => {
    expect(errorDeImporte('-100')).toBe('El precio no puede ser negativo.');
    expect(errorDeImporte('12a')).toBe('El precio no es un número válido.');
    expect(errorDeImporte('-1', 'Los gastos')).toBe('Los gastos no pueden ser negativos.');
    expect(errorDeImporte('')).toBe('');
    expect(errorDeImporte('15.000')).toBe('');
  });

  it('el precio no baja de lo cobrado, ni a 0 ni vacío', () => {
    const item = { pagos: [{ monto: 40000 }] };
    ['1000', '0', ''].forEach((t) => expect(errorDePrecio(item, t)).toContain('ya cobrado'));
    expect(errorDePrecio(item, '40.000')).toBe('');
    expect(errorDePrecio({ pagos: [] }, '')).toBe('');
  });
});

describe('catálogo', () => {
  it('exige nombre y precio válido', () => {
    expect(errorDeCatalogo({ nombre: '   ', precio: '' })).toBe('El nombre es obligatorio.');
    expect(errorDeCatalogo({ nombre: 'Lino', precio: 'abc' })).toContain('número válido');
    expect(errorDeCatalogo({ nombre: 'Lino', precio: '-500' })).toContain('negativo');
    expect(errorDeCatalogo({ nombre: 'Lino', precio: '' })).toBe('');
  });
});

describe('arreglo legado', () => {
  it('queda visible y conserva los datos originales', () => {
    const legado = { id: 'x', nombreCliente: 'Vecina', createdAt: 5, estado: 'Pendiente', costo: 900 };
    expect(normalizarArreglo(legado)).toEqual({ ...legado, cliente: 'Vecina', creadoEn: 5, estado: 'activo' });
    expect(normalizarArreglo({ cliente: 'A', estado: 'entregado' }).estado).toBe('entregado');
  });
});
