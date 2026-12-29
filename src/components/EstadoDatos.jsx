/** Distingue "cargando", "no se pudo leer" y contenido. Con datos en caché muestra el error arriba. */
export default function EstadoDatos({ colecciones, children }) {
  const conError = colecciones.filter((c) => c.error);
  const sinDatos = (c) => c.datos.length === 0;

  const aviso = conError.length > 0 && (
    <div role="alert" className="bg-peligro-claro border border-peligro/50 text-peligro text-sm rounded-2xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <span>No se pudieron leer los datos. Revisá la conexión.</span>
      <button onClick={() => conError.forEach((c) => c.reintentar())} className="shrink-0 bg-rosa text-sobre-rosa font-bold px-4 rounded-full text-sm">
        Reintentar
      </button>
    </div>
  );

  if (conError.some(sinDatos)) return aviso;
  if (colecciones.some((c) => c.cargando && sinDatos(c))) {
    return <p role="status" className="py-20 text-center text-tinta-suave animate-pulse">Cargando…</p>;
  }
  return <>{aviso}{children}</>;
}
