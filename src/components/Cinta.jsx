import { formatearMoneda, parseNumero } from '../domain/numeros';
import { totalPagado } from '../domain/pagos';

/** "Pagado X de Y" sobre una cinta métrica. */
export default function Cinta({ item }) {
  const precio = parseNumero(item.precio);
  const pagado = totalPagado(item);
  if (precio <= 0) {
    return <p className="text-sm text-stone-400">{pagado > 0 ? `Cobrado ${formatearMoneda(pagado)} · falta el precio` : 'Presupuesto a confirmar'}</p>;
  }
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-1.5 mb-1.5 tabular-nums text-sm text-stone-400">
        Pagado <strong className="text-lg text-stone-50">{formatearMoneda(pagado)}</strong> de {formatearMoneda(precio)}
      </p>
      <div className="cinta" aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(1, pagado / precio)})` }} /></div>
    </div>
  );
}
