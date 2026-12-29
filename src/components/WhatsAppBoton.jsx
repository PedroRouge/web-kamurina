import { urlWhatsApp } from '../domain/telefono';

/** Enlace a WhatsApp; si el número no tiene código de área avisa en vez de abrir un chat roto. */
export default function WhatsAppBoton({ telefono, mensaje, children, className = '' }) {
  if (!telefono) return null;
  const url = urlWhatsApp(telefono, mensaje);
  if (!url) {
    return <p className={`w-full text-xs text-oxido ${className}`}>Para escribir por WhatsApp, cargá el teléfono con código de área.</p>;
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`boton border border-oxido text-tinta px-4 rounded-full text-sm font-bold flex items-center justify-center gap-2 hover:bg-rosa-claro [&>svg]:text-exito ${className}`}
    >
      {children}
    </a>
  );
}
