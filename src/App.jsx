import LoginView from './views/LoginView';
import Taller from './Taller';
import SinAcceso from './components/SinAcceso';
import { useSesion } from './hooks/useSesion';

export default function App() {
  const { estado } = useSesion();

  if (estado === 'cargando') {
    return <p role="status" className="papel min-h-screen flex justify-center items-center text-tinta-suave animate-pulse">Abriendo el taller…</p>;
  }
  if (estado === 'anonimo') return <LoginView />;
  if (estado !== 'admin') return <SinAcceso estado={estado} />;
  return <Taller />;
}
