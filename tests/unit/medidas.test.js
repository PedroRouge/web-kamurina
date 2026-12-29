import { describe, expect, it } from 'vitest';
import { fusionarMedidas, medidasExtra } from '../../src/domain/medidas';
import { obtenerMedida } from '../../src/constants/medidas';

describe('medidas', () => {
  it('el ancho de pecho no toma el contorno', () => {
    const m = { 'Contorno de Busto': '92', Busto: '92', Pecho: '30' };
    expect(obtenerMedida(m, 'Ancho de pecho')).toBe('');
    expect(obtenerMedida(m, 'Contorno busto')).toBe('92');
  });
  it('fusionar conserva lo que no se edita', () => {
    expect(fusionarMedidas({ 'Tiro de pantalón': '26', Radio: '9' }, { Radio: '10' }))
      .toEqual({ 'Tiro de pantalón': '26', Radio: '10' });
  });
  it('vaciar un campo limpia también sus alias', () => {
    const r = fusionarMedidas({ 'Contorno de Cintura': '70' }, { 'Contorno cintura': '' });
    expect(obtenerMedida(r, 'Contorno cintura')).toBe('');
    expect(r).not.toHaveProperty('Contorno de Cintura');
  });
  it('extras: claves fuera de la lista, sin alias ni vacíos ni duplicados', () => {
    expect(medidasExtra({ 'Contorno de Cintura': '70', Tiro: '25', 'Tiro de pantalón': '26', Pecho: '30', Radio: '9', Otra: '' }))
      .toEqual([['Tiro de pantalón', '26'], ['Pecho', '30']]);
  });
});
