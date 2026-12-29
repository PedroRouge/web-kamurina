import { formatearMoneda } from '../domain/numeros';
import { fechaCorta, hoyISO } from '../domain/fechas';

const nombreMes = (mes) => {
  const [anio, m] = mes.split('-').map(Number);
  return new Date(anio, m - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
};

function Cifra({ titulo, valor, destacada }) {
  return (
    <div>
      <span className="block text-xs text-stone-400">{titulo}</span>
      <span className={destacada ? 'text-lg font-bold text-salvia tabular-nums break-words' : 'text-base font-semibold tabular-nums break-words'}>{formatearMoneda(Math.abs(valor))}{valor < 0 ? ' en contra' : ''}</span>
    </div>
  );
}

function Item({ item, ir }) {
  const { rechazado } = item;
  const arreglo = item.tipo === 'arreglo';
  const estado = rechazado ? 'Rechazado' : item.sinPagoRegistrado ? 'Sin pago registrado' : item.pagado ? 'Pagado' : 'Pendiente';
  return (
    <button
      onClick={() => (arreglo ? ir('arreglos') : ir('detalle-pedido', { pedidoId: item.id }))}
      className="w-full text-left bg-stone-950 border border-stone-800 p-3 rounded-xl hover:border-stone-600 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2"
    >
      <span className="min-w-0 w-full sm:w-auto break-words">
        <span className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="min-w-0 max-w-full text-sm font-bold text-stone-100 [overflow-wrap:anywhere]">{item.cliente} — {item.prenda}</span>
          {arreglo && <span className="text-[11px] px-2 py-0.5 rounded font-bold bg-stone-800 text-stone-300">Arreglo</span>}
          <span className={`text-[11px] px-2 py-0.5 rounded font-bold ${rechazado ? 'bg-red-950 text-tiza' : item.pagado ? 'bg-emerald-950 text-salvia' : 'bg-stone-800 text-stone-300'}`}>{estado}</span>
        </span>
        <span className="block text-xs text-stone-400">
          {arreglo ? '' : `${item.numero} · `}{item.createdAt ? fechaCorta(hoyISO(new Date(item.createdAt))) : ''}
        </span>
      </span>
      <span className="sm:text-right flex-shrink-0">
        <span className="text-sm font-bold block">{formatearMoneda(item.precio)}</span>
        <span className="block text-xs text-salvia font-medium">Cobrado en el mes {formatearMoneda(item.cobrado)}</span>
      </span>
    </button>
  );
}

export default function GananciasView({ resumen, ir, exportarReportePDF, isPdfExporting, pedidosSinPrecio }) {
  const meses = Object.entries(resumen).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-3xl">Ganancias</h2>
          <p className="text-stone-400 text-xs mt-1">Cobrado según la fecha de cada pago. Contratado según la fecha de alta. Ganancia: cobrado menos materiales.</p>
        </div>
        <button onClick={exportarReportePDF} disabled={isPdfExporting} className="bg-stone-100 text-stone-950 px-4 rounded-xl text-sm font-bold hover:bg-white disabled:opacity-60">
          {isPdfExporting ? 'Generando PDF...' : 'Exportar PDF'}
        </button>
      </div>

      {pedidosSinPrecio > 0 && (
        <p className="border border-dashed border-cinta/50 text-cinta text-sm px-4 py-3 rounded-2xl mb-6">
          <strong>{pedidosSinPrecio} pedido{pedidosSinPrecio > 1 ? 's' : ''}</strong> activo{pedidosSinPrecio > 1 ? 's' : ''} sin precio: no figuran como contratado.
        </p>
      )}

      {meses.length === 0 ? (
        <p className="text-stone-400 text-center py-12">Todavía no hay pedidos ni arreglos con precio o pagos.</p>
      ) : (
        <div className="space-y-6 print-ganancias-exclusiva">
          {meses.map(([mes, datos]) => (
            <section key={mes} className="bg-stone-900 border border-stone-800 p-4 sm:p-5 rounded-2xl">
              <div className="border-b border-stone-800 pb-4 mb-4">
                <h3 className="titulo text-xl first-letter:uppercase mb-3">{nombreMes(mes)}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Cifra titulo="Cobrado" valor={datos.cobrado} />
                  <Cifra titulo="Contratado" valor={datos.contratado} />
                  <Cifra titulo="Saldo por cobrar" valor={datos.saldo} />
                  <Cifra titulo="Ganancia" valor={datos.ganancia} destacada />
                </div>
              </div>
              <div className="space-y-2">
                {[...datos.items].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map((i) => <Item key={i.id} item={i} ir={ir} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
