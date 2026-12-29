import LoginView from './views/LoginView';
import Taller from './Taller';
import SinAcceso from './components/SinAcceso';
import { useSesion } from './hooks/useSesion';

export default function App() {
  const { estado } = useSesion();

  if (estado === 'cargando') {
    return <div className="min-h-screen bg-stone-950 flex justify-center items-center text-stone-400">Cargando aplicación...</div>;
  }
  if (estado === 'anonimo') return <LoginView />;
  if (estado !== 'admin') return <SinAcceso estado={estado} />;
  return <Taller />;
}
