import { Lock, WifiOff } from 'lucide-react';
import { cerrarSesion, reintentarRol } from '../services/auth';

export default function SinAcceso({ estado }) {
  const sinPermiso = estado === 'sin-permiso';
  const Icono = sinPermiso ? Lock : WifiOff;
  return (
    <main className="papel min-h-screen flex flex-col justify-center items-center p-6 text-stone-300">
      <div className="w-full max-w-sm">
        <Icono aria-hidden="true" size={32} className="text-cinta mb-4" />
        <h1 className="text-3xl text-stone-50 mb-2">{sinPermiso ? 'Esta cuenta no tiene acceso' : 'No pudimos verificar tu acceso'}</h1>
        <p role="alert" className="mb-6">
          {sinPermiso
            ? 'Cerrá sesión e ingresá con la cuenta del taller.'
            : 'Revisá la conexión a internet y probá de nuevo. Tus datos no se tocaron.'}
        </p>
        {estado === 'error' && (
          <button onClick={reintentarRol} className="w-full bg-cinta text-stone-950 rounded-xl font-bold mb-3">Reintentar</button>
        )}
        <button onClick={() => cerrarSesion({ forzar: true })} className="w-full border border-stone-700 text-stone-200 rounded-xl font-bold">Cerrar sesión</button>
      </div>
    </main>
  );
}
