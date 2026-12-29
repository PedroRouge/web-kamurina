import { useState } from 'react';
import { iniciarSesion, iniciarSesionGoogle } from '../services/auth';
import { useAccionUnica } from '../hooks/useAccionUnica';

const MENSAJES = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
  'auth/network-request-failed': 'Sin conexión. Probá de nuevo.'
};

export default function LoginView() {
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [error, setError] = useState('');

  const [ingresar, ingresando] = useAccionUnica(async (conGoogle) => {
    setError('');
    try {
      await (conGoogle ? iniciarSesionGoogle() : iniciarSesion(loginUser, loginPass));
    } catch (err) {
      console.error('Error al ingresar:', err.code);
      setError(MENSAJES[err.code] || (conGoogle ? 'No se pudo ingresar con Google' : 'No se pudo iniciar sesión'));
    }
  });

  return (
    <div translate="no" className="notranslate papel min-h-screen text-stone-100 flex items-center justify-center p-4 md:p-8">
      <main className="w-full max-w-sm">
        
        <img src="/icon.svg" alt="" width="72" height="72" className="w-18 h-18 rounded-2xl border border-stone-800 mb-5" />
        <h1 className="text-5xl leading-[1.05] text-stone-50 mb-3">
          Atelier<br />Kamurina
        </h1>
        <p className="pespunte pt-3 text-stone-400 mb-8">Ingresá para ver tu taller.</p>
        
        <form onSubmit={(e) => { e.preventDefault(); ingresar(false); }} className="space-y-4">
          <input 
            type="email"
            placeholder="Correo electrónico"
            aria-label="Correo electrónico"
            autoComplete="username"
            value={loginUser}
            onChange={(e) => setLoginUser(e.target.value)}
            className="campo" 
            required 
          />
          <input 
            type="password" 
            placeholder="Contraseña"
            aria-label="Contraseña"
            autoComplete="current-password"
            value={loginPass}
            onChange={(e) => setLoginPass(e.target.value)}
            className="campo" 
            required 
          />
          {error && <p role="alert" className="text-tiza text-sm">{error}</p>}
          
          <button 
            type="submit"
            disabled={ingresando}
            className="w-full py-3 rounded-xl font-bold bg-cinta text-stone-950 disabled:opacity-60"
          >
            {ingresando ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center space-x-2">
          <div className="h-px bg-stone-800 w-full"></div>
          <span className="text-sm text-stone-400">o</span>
          <div className="h-px bg-stone-800 w-full"></div>
        </div>

        <button 
          onClick={() => ingresar(true)} 
          type="button" 
          className="w-full mt-6 bg-stone-950 text-white py-3 rounded-xl font-bold border border-stone-800 hover:bg-stone-900 transition-colors flex items-center justify-center gap-2"
        >
          <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continuar con Google
        </button>

      </main>
    </div>
  );
}
