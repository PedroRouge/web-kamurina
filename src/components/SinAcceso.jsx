import { Lock, WifiOff } from 'lucide-react';
import { cerrarSesion, reintentarRol } from '../services/auth';

export default function SinAcceso({ estado }) {
  const sinPermiso = estado === 'sin-permiso';
  const Icono = sinPermiso ? Lock : WifiOff;
  return (
    <main className="papel min-h-screen flex flex-col justify-center items-center p-6 text-tinta">
      <div className="w-full max-w-sm">
        <Icono aria-hidden="true" size={32} className="text-oxido mb-4" />
        <h1 className="text-3xl text-tinta mb-2">{sinPermiso ? 'Esta cuenta no tiene acceso' : 'No pudimos verificar tu acceso'}</h1>
        <p role="alert" className="mb-6">
          {sinPermiso
            ? 'Cerrá sesión e ingresá con la cuenta del taller.'
            : 'Puede ser la conexión a internet o que esta cuenta no tenga permiso. Probá de nuevo o ingresá con la cuenta del taller. Tus datos no se tocaron.'}
        </p>
        {estado === 'error' && (
          <button onClick={reintentarRol} className="w-full bg-rosa text-sobre-rosa rounded-full font-bold mb-3">Reintentar</button>
        )}
        <button onClick={() => cerrarSesion({ forzar: true })} className="w-full border border-linea-fuerte text-tinta rounded-xl font-bold">Cerrar sesión</button>
      </div>
    </main>
  );
}
