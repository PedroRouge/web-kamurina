/** Avisos de sincronización: escrituras pendientes y fotos en cola. */
export default function Avisos({ hayPendientes, cola, sincronizar }) {
  return (
    <>
      {hayPendientes && (
        <p role="status" className="relative z-20 max-w-6xl mx-auto mb-4 bg-stone-900 border border-stone-700 p-3 rounded-2xl text-sm text-stone-300">
          Hay cambios pendientes de sincronizar. Se envían solos cuando haya conexión.
        </p>
      )}
      {cola.pendientes > 0 && (
        <div role="status" className="relative z-20 max-w-6xl mx-auto mb-4 bg-stone-900 border border-cinta/50 p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-sm text-stone-200">
          <span>
            <strong>{cola.pendientes}</strong> foto(s) guardada(s) en este equipo
            {cola.conError > 0 ? ` (${cola.conError} con error, se reintentan)` : ''}. No se borran hasta subirse.
          </span>
          {navigator.onLine && (
            <button onClick={sincronizar} className="bg-cinta text-stone-950 font-bold px-4 rounded-xl whitespace-nowrap">
              Subir ahora
            </button>
          )}
        </div>
      )}
    </>
  );
}
