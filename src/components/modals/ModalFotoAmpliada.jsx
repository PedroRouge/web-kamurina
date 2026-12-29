import { X } from 'lucide-react';
import { useModal } from '../../hooks/useModal';

function Visor({ foto, cerrar }) {
  const ref = useModal(true, cerrar);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Foto ampliada" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4" onClick={cerrar}>
      <button
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 text-tinta bg-superficie border border-linea-fuerte w-11 h-11 flex items-center justify-center rounded-full z-10"
        onClick={cerrar}
        aria-label="Cerrar"
      >
        <X aria-hidden="true" size={20} />
      </button>
      <img src={foto} alt="Foto ampliada" className="max-w-full max-h-[85dvh] object-contain rounded-xl" onClick={(e) => e.stopPropagation()} />
    </div>
  );
}

export default function ModalFotoAmpliada({ fotoAmpliada, setFotoAmpliada }) {
  return fotoAmpliada ? <Visor foto={fotoAmpliada} cerrar={() => setFotoAmpliada(null)} /> : null;
}
