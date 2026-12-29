import { X } from 'lucide-react';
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
      <h3 className="titulo text-xl mb-4">{titulo}</h3>
      {fotos.length === 0 ? (
        <p className="text-tinta-suave text-sm mb-4">Todavía no hay fotos de este pedido.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 mb-4">
          {fotos.map((img, i) => (
            <div key={img} className="relative min-w-0">
              <button type="button" className="block w-full" onClick={() => setFotoAmpliada(img)}>
                <img src={img} alt={`Trabajo ${i + 1}`} className="foto w-full aspect-[3/4] object-cover bg-papel rounded-xl" />
              </button>
              <button
                type="button"
                onClick={() => pedirConfirmacion({ text: '¿Eliminar esta foto?', action: () => acciones.quitarFoto(pedido, img) })}
                className="absolute top-1 right-1 w-11 h-11 bg-papel text-tinta hover:text-peligro rounded-full flex items-center justify-center border border-linea-fuerte"
                aria-label="Eliminar foto"
              ><X aria-hidden="true" size={18} /></button>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); subir(e.currentTarget); }} className="flex flex-col sm:flex-row gap-2">
        <input name="nuevaFotoArchivo" type="file" accept="image/*" aria-label="Nueva foto" className="w-full min-w-0 bg-superficie p-2.5 rounded-xl border border-linea text-xs text-tinta file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-rosa-claro file:text-tinta cursor-pointer" />
        <button type="submit" disabled={subiendo} className="bg-rosa text-sobre-rosa px-4 rounded-full text-sm font-bold whitespace-nowrap hover:bg-rosa/90 disabled:opacity-50">
          {subiendo ? 'Subiendo...' : 'Agregar foto'}
        </button>
      </form>
    </>
  );
}
