import { fotosDe } from '../domain/pedidos';
import { useAccionUnica } from '../hooks/useAccionUnica';

export default function FotosPedido({ pedido, acciones, pedirConfirmacion, setFotoAmpliada, conEspera, titulo = 'Fotos del Trabajo' }) {
  const fotos = fotosDe(pedido);
  const [subir, subiendo] = useAccionUnica(async (form) => {
    const archivo = form.nuevaFotoArchivo.files[0];
    if (await conEspera(() => acciones.anadirFoto(pedido, archivo))) form.reset();
  });

  return (
    <>
      <h3 className="text-lg font-semibold mb-4">{titulo}</h3>
      {fotos.length === 0 ? (
        <p className="text-stone-500 text-xs italic mb-4">No hay fotos guardadas en este pedido.</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4 mb-4">
          {fotos.map((img, i) => (
            <div key={img} className="relative flex-shrink-0">
              <button type="button" onClick={() => setFotoAmpliada(img)}>
                <img src={img} alt={`Trabajo ${i + 1}`} className="w-32 h-32 object-contain bg-stone-950/60 rounded-xl border border-stone-800 hover:opacity-80" />
              </button>
              <button
                type="button"
                onClick={() => pedirConfirmacion({ text: '¿Eliminar esta foto?', action: () => acciones.quitarFoto(pedido, img) })}
                className="tap-target absolute top-2 right-2 bg-stone-950/80 text-stone-400 hover:text-red-400 w-8 h-8 rounded-full flex items-center justify-center text-xs border border-stone-800"
                aria-label="Eliminar foto"
              >✕</button>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); subir(e.currentTarget); }} className="flex flex-col sm:flex-row gap-2">
        <input name="nuevaFotoArchivo" type="file" accept="image/*" aria-label="Nueva foto" className="w-full bg-stone-900/50 p-2.5 rounded-xl border border-stone-800 text-xs text-stone-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-stone-800 file:text-white cursor-pointer" />
        <button type="submit" disabled={subiendo} className="bg-white text-stone-950 px-4 py-3 sm:py-2 rounded-xl text-sm font-bold whitespace-nowrap hover:bg-stone-200 disabled:opacity-50">
          {subiendo ? 'Subiendo...' : 'Agregar Foto'}
        </button>
      </form>
    </>
  );
}
