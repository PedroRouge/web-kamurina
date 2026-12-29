import { describe, expect, it } from 'vitest';
import { pedidoEsDeCliente, sugerirPedidosSinVincular } from '../../src/domain/clientes';
import { telefonoWhatsApp, urlWhatsApp } from '../../src/domain/telefono';

const ana = { id: 'c-ana', nombre: 'Ana Prueba', telefono: '3435550001' };
const mariana = { id: 'c-mariana', nombre: 'Mariana Prueba', telefono: '1155550001' };
const clientes = [ana, mariana];

describe('vinculación de clientas', () => {
  it('solo por identificador', () => {
    expect(pedidoEsDeCliente({ clienteId: 'c-ana' }, ana)).toBe(true);
    expect(pedidoEsDeCliente({ clienteId: 'u1' }, { ...ana, authUid: 'u1' })).toBe(true);
    expect(pedidoEsDeCliente({ clienteId: '', cliente: 'Ana Prueba' }, ana)).toBe(false);
  });
  it('sugiere solo huérfanos con nombre o teléfono exacto', () => {
    const pedidos = [
      { id: '1', cliente: 'ana  prueba' },
      { id: '2', cliente: 'Otra', telefono: '+54 9 343 555-0001' },
      { id: '3', cliente: 'Mariana Prueba' },
      { id: '4', cliente: 'Ana Prueba', clienteId: 'c-mariana' },
      { id: '5', cliente: 'Ana Prueba', clienteId: 'borrada' },
      { id: '6', cliente: 'Ana', telefono: '1155550001' }
    ];
    expect(sugerirPedidosSinVincular(ana, pedidos, clientes).map((p) => p.id)).toEqual(['1', '2', '5']);
  });
});

describe('WhatsApp', () => {
  it.each([
    ['3435550001', '5493435550001'], ['0343 15 555-0001', '5493435550001'], ['11 15 5555 0001', '5491155550001'],
    ['+54 9 11 5555-0001', '5491155550001'], ['543435550001', '5493435550001'],
    ['155550001', null], ['5550001', null], ['', null], [undefined, null]
  ])('%s -> %s', (tel, esperado) => expect(telefonoWhatsApp(tel)).toBe(esperado));
  it('arma la url o null', () => {
    expect(urlWhatsApp('3435550001', 'Hola ñ')).toBe('https://wa.me/5493435550001?text=Hola%20%C3%B1');
    expect(urlWhatsApp('123', 'x')).toBeNull();
  });
});
