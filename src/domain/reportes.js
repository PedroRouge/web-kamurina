import { ENTREGADO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { parseNumero, redondear } from './numeros';
import { fechaDePago, mesLocal } from './fechas';
import { estaPagado, saldo } from './pagos';
import { numeroVisible } from './pedidos';

const mesVacio = () => ({ cobrado: 0, contratado: 0, saldo: 0, costos: 0, ganancia: 0, items: new Map() });

const fuentes = (pedidos, arreglos) => [
  ...pedidos.map((p) => ({
    doc: p, tipo: 'pedido', creado: p.createdAt, cliente: p.cliente, prenda: p.prenda,
    numero: numeroVisible(p), rechazado: p.estado === RECHAZADO, cuenta: p.estado !== RECHAZADO && p.estado !== PENDIENTE,
    entregado: p.estado === ENTREGADO
  })),
  ...arreglos.map((a) => ({
    doc: a, tipo: 'arreglo', creado: a.creadoEn, cliente: a.cliente, prenda: a.descripcion,
    numero: a.id, cuenta: true, entregado: a.estado === 'entregado'
  }))
];

/**
 * Cobrado: por mes en que entró el dinero. Contratado, saldo y costos: por mes de alta.
 * Ganancia: cobrado menos costos del mes.
 */
export const resumenMensual = (pedidos = [], arreglos = []) => {
  const meses = {};

  fuentes(pedidos, arreglos).forEach((f) => {
    const precio = parseNumero(f.doc.precio);
    const mesAlta = mesLocal(f.creado) || mesLocal(f.doc.entrega) || mesLocal(Date.now());

    const item = (mes) => {
      meses[mes] ||= mesVacio();
      if (!meses[mes].items.has(f.doc.id)) {
        meses[mes].items.set(f.doc.id, {
          id: f.doc.id, tipo: f.tipo, numero: f.numero, cliente: f.cliente, prenda: f.prenda,
          createdAt: f.creado, rechazado: Boolean(f.rechazado), precio, gastos: 0, cobrado: 0, saldo: saldo(f.doc),
          pagado: estaPagado(f.doc), ganancia: 0,
          sinPagoRegistrado: f.entregado && precio > 0 && !(f.doc.pagos || []).length
        });
      }
      return meses[mes].items.get(f.doc.id);
    };

    (f.doc.pagos || []).forEach((pago) => {
      const monto = parseNumero(pago.monto);
      if (monto <= 0) return;
      const mes = mesLocal(fechaDePago(pago)) || mesAlta;
      item(mes).cobrado += monto;
      meses[mes].cobrado += monto;
    });

    if (!f.cuenta || precio <= 0) return;
    const gastos = parseNumero(f.doc.gastos);
    item(mesAlta).gastos = gastos;
    meses[mesAlta].contratado += precio;
    meses[mesAlta].saldo += saldo(f.doc);
    meses[mesAlta].costos += gastos;
  });

  Object.values(meses).forEach((m) => {
    m.items = [...m.items.values()].map((i) => ({ ...i, cobrado: redondear(i.cobrado), ganancia: redondear(i.cobrado - i.gastos) }));
    ['cobrado', 'contratado', 'saldo', 'costos'].forEach((k) => { m[k] = redondear(m[k]); });
    m.ganancia = redondear(m.cobrado - m.costos);
  });

  return meses;
};
