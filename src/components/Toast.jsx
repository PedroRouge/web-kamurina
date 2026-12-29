import { CircleCheck, Info, TriangleAlert } from 'lucide-react';

const TIPOS = {
  exito: { Icono: CircleCheck, color: 'text-salvia', borde: 'border-stone-700' },
  aviso: { Icono: Info, color: 'text-cinta', borde: 'border-stone-700' },
  error: { Icono: TriangleAlert, color: 'text-tiza', borde: 'border-red-900' }
};

/** Abajo, sobre la barra de navegación. La región viva está siempre montada para que se anuncie. */
export default function Toast({ message }) {
  const { Icono, color, borde } = TIPOS[message?.tipo] || TIPOS.aviso;
  return (
    <div
      role={message?.tipo === 'error' ? 'alert' : 'status'}
      className="aviso-flotante fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-6 z-[200] mx-auto max-w-md pointer-events-none"
    >
      {message && (
        <div key={message.texto} className={`entrar flex items-start gap-3 bg-stone-900 border ${borde} text-stone-100 px-4 py-3 rounded-2xl shadow-2xl`}>
          <Icono aria-hidden="true" size={18} className={`shrink-0 mt-px ${color}`} />
          <span className="text-sm font-medium break-words min-w-0">{message.texto}</span>
        </div>
      )}
    </div>
  );
}
