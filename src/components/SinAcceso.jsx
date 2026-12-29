import { cerrarSesion, reintentarRol } from '../services/auth';

export default function SinAcceso({ estado }) {
  return (
    <div className="min-h-screen bg-stone-950 flex flex-col justify-center items-center gap-4 p-6 text-center text-stone-300">
      <p role="alert">
        {estado === 'sin-permiso'
          ? 'Esta cuenta no tiene permiso para usar la app.'
          : 'No pudimos verificar tu acceso. Revisá la conexión.'}
      </p>
      {estado === 'error' && (
        <button onClick={reintentarRol} className="tap-target bg-white text-stone-950 px-4 py-2 rounded-xl font-bold">Reintentar</button>
      )}
      <button onClick={() => cerrarSesion({ forzar: true })} className="tap-target text-stone-400 underline">Cerrar sesión</button>
    </div>
  );
}
