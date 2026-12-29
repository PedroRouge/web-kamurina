import { describe, expect, it } from 'vitest';
import { formatearMoneda, parseDecimal, parseNumero, valorDineroInicial } from '../../src/domain/numeros';

describe('parseNumero (dinero es-AR)', () => {
  it.each([
    ['15.000', 15000], ['1.250,50', 1250.5], ['15.50', 15.5], ['15,5', 15.5], ['1.000.000', 1000000],
    ['$ 15.000', 15000], ['15000', 15000], ['0.500', 0.5], ['1,250.50', 1250.5], [8500, 8500]
  ])('%s -> %s', (entrada, esperado) => expect(parseNumero(entrada)).toBe(esperado));

  it('usa el fallback con vacíos o texto', () => {
    expect(parseNumero('', 7)).toBe(7);
    expect(parseNumero('abc', 7)).toBe(7);
    expect(parseNumero('15abc', 7)).toBe(7);
    expect(parseNumero(null)).toBe(0);
  });

  it('no admite negativos', () => expect(parseNumero('-5')).toBe(0));
});

describe('parseDecimal', () => {
  it('punto o coma son decimales', () => {
    expect(parseDecimal('0.500')).toBe(0.5);
    expect(parseDecimal('2,5')).toBe(2.5);
    expect(parseDecimal('', 3)).toBe(3);
  });
});

describe('formato', () => {
  it('moneda', () => expect(formatearMoneda('15.000')).toBe('$15.000'));
  it('el valor inicial de un campo se vuelve a leer igual', () => {
    [15000, 1.125, 15.5].forEach((n) => expect(parseNumero(valorDineroInicial(n))).toBeCloseTo(n, 2));
    expect(valorDineroInicial(0)).toBe('');
  });
});
