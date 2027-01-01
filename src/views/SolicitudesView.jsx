import { numeroVisible } from '../domain/pedidos';

export default function SolicitudesView({ solicitudes, alRechazar, acciones }) {
  return (
    <div>
      <h2 className="text-3xl mb-6">Solicitudes pendientes</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {solicitudes.length === 0 ? (
          <p className="col-span-full text-stone-400 text-center py-10 italic">No hay nuevas solicitudes de pedidos pendientes de aprobación.</p>
        ) : (
          solicitudes.map(p => (
            <div key={p.id} className="min-w-0 bg-stone-900 border border-stone-700 p-5 rounded-2xl relative flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs text-stone-400">{numeroVisible(p)}</span>
                  <span className="text-xs font-bold text-cinta">
                    Pendiente de Aprobación
                  </span>
                </div>

                <h3 className="text-lg font-semibold">{p.cliente}</h3>
                <p className="text-stone-300 text-sm mb-2">Prenda: <strong>{p.prenda}</strong></p>
                
                {p.descripcionDetalle && (
                  <div className="texto-libre bg-stone-950/60 border border-stone-800 p-3 rounded-xl mb-3 text-xs text-stone-300">
                    <strong className="text-stone-400 block mb-1">Detalles (Color, forma, tela):</strong>
                    {p.descripcionDetalle}
                  </div>
                )}

                {(p.fotos?.[0] || p.foto) && <img src={p.fotos?.[0] || p.foto} alt={`Foto del pedido de ${p.cliente}`} className="w-full h-24 object-cover rounded-xl mb-4 border border-stone-800" />}
              </div>

              <div className="flex gap-2 mt-4 pt-4 border-t border-stone-800">
                <button 
                  onClick={() => alRechazar(p.id)}
                  className="flex-1 bg-red-950/40 text-tiza border border-red-900/50 py-2.5 rounded-xl text-sm font-bold hover:bg-red-900/40 transition-colors"
                >
                  Rechazar
                </button>
                <button 
                  onClick={() => acciones.aceptar(p)}
                  className="flex-1 bg-stone-100 text-stone-950 py-2.5 rounded-xl text-sm font-bold hover:bg-stone-200 transition-colors"
                >
                  Aceptar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
