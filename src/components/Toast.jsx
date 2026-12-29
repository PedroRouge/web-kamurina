import { CircleCheck, Info, TriangleAlert } from 'lucide-react';

const TIPOS = {
  exito: { Icono: CircleCheck, color: 'text-exito', borde: 'border-linea-fuerte' },
  aviso: { Icono: Info, color: 'text-oxido', borde: 'border-linea-fuerte' },
  error: { Icono: TriangleAlert, color: 'text-peligro', borde: 'border-peligro/50' }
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
        <div key={message.texto} className={`entrar flex items-start gap-3 bg-superficie border ${borde} text-tinta px-4 py-3 rounded-2xl shadow-alta`}>
          <Icono aria-hidden="true" size={18} className={`shrink-0 mt-px ${color}`} />
          <span className="text-sm font-medium break-words min-w-0">{message.texto}</span>
        </div>
      )}
    </div>
  );
}
