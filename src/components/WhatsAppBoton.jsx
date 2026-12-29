import { urlWhatsApp } from '../domain/telefono';

/** Enlace a WhatsApp; si el número no tiene código de área avisa en vez de abrir un chat roto. */
export default function WhatsAppBoton({ telefono, mensaje, children, className = '' }) {
  if (!telefono) return null;
  const url = urlWhatsApp(telefono, mensaje);
  if (!url) {
    return (
      <p className={`text-[11px] text-amber-300 ${className}`} onClick={(e) => e.stopPropagation()}>
        Para escribir por WhatsApp, cargá el teléfono con código de área.
      </p>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`w-full bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-900/40 transition-colors ${className}`}
    >
      {children}
    </a>
  );
}
