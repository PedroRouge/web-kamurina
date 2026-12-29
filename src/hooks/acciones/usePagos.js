import { useCallback, useState } from 'react';
import { agregarPago, quitarPago } from '../../services/repos';
import { formatearMoneda, parseNumero } from '../../domain/numeros';
import { construirPago, estaPagado, saldo, validarPago } from '../../domain/pagos';
import { guardarConAviso } from '../mensajes';
import { useAccionUnica } from '../useAccionUnica';

const CERRADO = { abierto: false, coleccion: null, itemId: null, id: null, ahora: null };

export const motivoPago = (motivo, item) => ({
  monto: 'Ingresá un monto mayor a 0.',
  'sin-precio': 'Primero cargá el precio total.',
  'sin-saldo': 'No queda saldo por pagar.',
  excede: `El monto supera el saldo (${formatearMoneda(saldo(item))}).`
}[motivo] || '');

/** Modal de pago para pedidos y arreglos. El id del pago se fija al abrirlo. */
export function usePagos({ mostrarToast, pedidos, arreglos }) {
  const [modal, setModal] = useState(CERRADO);
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState('Efectivo');
  const item = (modal.coleccion === 'arreglos' ? arreglos : pedidos).find((x) => x.id === modal.itemId) || null;

  const abrir = useCallback((coleccion, itemId) => {
    setMonto('');
    setMetodo('Efectivo');
    setModal({ abierto: true, coleccion, itemId, id: crypto.randomUUID(), ahora: new Date() });
  }, []);
  const cerrar = useCallback(() => setModal(CERRADO), []);

  const [registrar, ocupado] = useAccionUnica(async () => {
    if (!modal.abierto || !item) return;
    const valor = parseNumero(monto, NaN);
    const validacion = validarPago(item, valor);
    if (!validacion.ok) {
      mostrarToast(motivoPago(validacion.motivo, item));
      return;
    }
    const pago = construirPago({ id: modal.id, monto: valor, metodo, ahora: modal.ahora });
    const pagado = estaPagado({ ...item, pagos: [...(item.pagos || []), pago] });
    const ok = await guardarConAviso(
      mostrarToast, () => agregarPago(modal.coleccion, item.id, pago, pagado),
      'Pago registrado', 'No se pudo registrar el pago'
    );
    if (ok) cerrar();
  });

  const eliminar = useCallback((coleccion, documento, pago) => {
    const pagado = estaPagado({ ...documento, pagos: (documento.pagos || []).filter((p) => p !== pago) });
    return guardarConAviso(
      mostrarToast, () => quitarPago(coleccion, documento.id, pago, pagado),
      'Pago eliminado', 'No se pudo eliminar el pago'
    );
  }, [mostrarToast]);

  return { modal, item, monto, setMonto, metodo, setMetodo, abrir, cerrar, registrar, ocupado, eliminar };
}
