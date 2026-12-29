import { formatearMoneda } from '../domain/numeros';
import { fechaCorta, hoyISO } from '../domain/fechas';

const nombreMes = (mes) => {
  const [anio, m] = mes.split('-').map(Number);
  return new Date(anio, m - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
};

function Cifra({ titulo, valor, destacada }) {
  return (
    <div>
      <span className="block text-[10px] text-stone-500 uppercase">{titulo}</span>
      <span className={destacada ? 'text-xl font-bold text-emerald-400' : 'text-base font-semibold'}>{formatearMoneda(Math.abs(valor))}{valor < 0 ? ' en contra' : ''}</span>
    </div>
  );
}

function Item({ item, ir }) {
  const arreglo = item.tipo === 'arreglo';
  const estado = item.sinPagoRegistrado ? 'Sin pago registrado' : item.pagado ? 'Pagado' : 'Pendiente';
  return (
    <button
      onClick={() => (arreglo ? ir('arreglos') : ir('detalle-pedido', { pedidoId: item.id }))}
      className="w-full text-left bg-stone-900/60 border border-stone-800/80 p-4 rounded-xl hover:border-stone-600 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs font-bold text-stone-200">{item.cliente} — {item.prenda}</span>
          {arreglo && <span className="text-[9px] uppercase px-2 py-0.5 rounded font-bold bg-stone-800 text-stone-300">Arreglo</span>}
          <span className={`text-[9px] uppercase px-2 py-0.5 rounded font-bold ${item.pagado ? 'bg-emerald-950 text-emerald-300' : 'bg-stone-800 text-stone-300'}`}>{estado}</span>
        </span>
        <span className="block text-[11px] text-stone-500">
          {arreglo ? '' : `${item.numero} · `}{item.createdAt ? fechaCorta(hoyISO(new Date(item.createdAt))) : ''}
        </span>
      </span>
      <span className="text-right flex-shrink-0">
        <span className="text-sm font-bold block">{formatearMoneda(item.precio)}</span>
        <span className="block text-xs text-emerald-400 font-medium">Cobrado en el mes {formatearMoneda(item.cobrado)}</span>
      </span>
    </button>
  );
}

export default function GananciasView({ resumen, ir, exportarReportePDF, isPdfExporting, pedidosSinPrecio }) {
  const meses = Object.entries(resumen).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="bg-stone-900/40 backdrop-blur-md border border-stone-800 p-6 md:p-8 rounded-3xl max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold">Ganancias Mensuales</h2>
          <p className="text-stone-400 text-xs mt-1">Cobrado según la fecha de cada pago. Contratado según la fecha de alta. Ganancia: cobrado menos materiales.</p>
        </div>
        <button onClick={exportarReportePDF} disabled={isPdfExporting} className="bg-white text-stone-950 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-stone-200 shadow-lg disabled:opacity-60">
          {isPdfExporting ? 'Generando PDF...' : 'Exportar Reporte (PDF)'}
        </button>
      </div>

      {pedidosSinPrecio > 0 && (
        <p className="bg-amber-950/30 border border-amber-900/50 text-amber-300 text-xs px-4 py-3 rounded-2xl mb-6">
          <strong>{pedidosSinPrecio} pedido{pedidosSinPrecio > 1 ? 's' : ''}</strong> activo{pedidosSinPrecio > 1 ? 's' : ''} sin precio: no figuran como contratado.
        </p>
      )}

      {meses.length === 0 ? (
        <p className="text-stone-500 text-center py-10 italic">Todavía no hay pedidos ni arreglos con precio o pagos.</p>
      ) : (
        <div className="space-y-6 print-ganancias-exclusiva">
          {meses.map(([mes, datos]) => (
            <section key={mes} className="bg-stone-950/60 border border-stone-800 p-5 rounded-2xl">
              <div className="border-b border-stone-800 pb-4 mb-4">
                <h3 className="text-lg font-semibold uppercase tracking-wider text-stone-300 mb-3">{nombreMes(mes)}</h3>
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
