import { useId } from 'react';
import { useModal } from '../../hooks/useModal';

/** Hoja inferior en el teléfono, ventana centrada en pantallas grandes. */
export default function Dialogo({ titulo, alCerrar, children, z = 'z-[110]' }) {
  const ref = useModal(true, alCerrar);
  const id = useId();
  return (
    <div
      className={`fixed inset-0 ${z} flex items-end sm:items-center justify-center bg-black/70 sm:p-4`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) alCerrar(); }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="entrar w-full sm:max-w-sm max-h-[92dvh] overflow-y-auto overscroll-contain bg-superficie border border-linea-fuerte rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-alta"
      >
        <h2 id={id} className="text-xl mb-3 text-tinta">{titulo}</h2>
        {children}
      </div>
    </div>
  );
}
