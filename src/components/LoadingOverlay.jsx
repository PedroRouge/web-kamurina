import React from 'react';

// Solo se muestra para operaciones realmente lentas (ej: subida de foto a Cloudinary).
// Para guardados simples de Firestore, usar el estado `guardando` local en el botón.
export default function LoadingOverlay({ isSaving, message = 'Guardando...' }) {
  if (!isSaving) return null;

  return (
    <div role="status" className="fixed inset-x-0 top-3 z-[250] flex justify-center pointer-events-none">
      <div className="bg-superficie border border-linea-fuerte px-5 py-3 rounded-2xl text-tinta text-xs font-semibold flex items-center gap-2.5 shadow-alta">
        <span className="w-3.5 h-3.5 border-2 border-oxido border-t-transparent rounded-full animate-spin flex-shrink-0" />
        {message}
      </div>
    </div>
  );
}
