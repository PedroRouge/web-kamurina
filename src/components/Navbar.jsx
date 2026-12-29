import {
  Bell, Calculator, ClipboardPlus, Download, Ellipsis, LogOut, Plus, Scissors, Shirt,
  Spool, SwatchBook, UserPlus, Users, Wallet
} from 'lucide-react';
import Dialogo from './modals/Dialogo';
import Wordmark from './Wordmark';

const PEDIDOS = { vista: 'dashboard', nombre: 'Pedidos', Icono: Shirt, incluye: ['dashboard', 'detalle-pedido', 'nuevo-pedido'] };
const CLIENTAS = { vista: 'clientes', nombre: 'Clientas', Icono: Users, incluye: ['clientes', 'detalle-cliente', 'editar-cliente', 'nuevo-cliente'] };
const ARREGLOS = { vista: 'arreglos', nombre: 'Arreglos', Icono: Scissors, incluye: ['arreglos'] };
const RESTO = [
  { vista: 'catalogo', nombre: 'Telas', Icono: SwatchBook, incluye: ['catalogo', 'nueva-tela'] },
  { vista: 'catalogo-avios', nombre: 'Avíos', Icono: Spool, incluye: ['catalogo-avios', 'nuevo-avio'] },
  { vista: 'calculadora', nombre: 'Calculadora', Icono: Calculator, incluye: ['calculadora'] },
  { vista: 'ganancias', nombre: 'Ganancias', Icono: Wallet, incluye: ['ganancias'] }
];
const PRINCIPALES = [PEDIDOS, CLIENTAS, ARREGLOS, ...RESTO];

const CREAR = [
  { vista: 'nuevo-pedido', nombre: 'Nuevo pedido', Icono: ClipboardPlus },
  { vista: 'nuevo-cliente', nombre: 'Nueva clienta', Icono: UserPlus },
  { vista: 'arreglo', nombre: 'Nuevo arreglo', Icono: Scissors },
  { vista: 'nueva-tela', nombre: 'Nueva tela', Icono: SwatchBook },
  { vista: 'nuevo-avio', nombre: 'Nuevo avío', Icono: Spool }
];

function Opcion({ nombre, Icono, activa, onClick, extra, className = 'text-tinta' }) {
  return (
    <button onClick={onClick} aria-current={activa ? 'page' : undefined} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left font-medium hover:bg-rosa-claro ${activa ? 'bg-rosa-claro text-oxido' : className}`}>
      <Icono aria-hidden="true" size={20} className="shrink-0" />
      <span className="flex-1">{nombre}</span>
      {extra}
    </button>
  );
}

/**
 * Barra inferior en el teléfono y barra superior desde 1024px.
 * `menu` es 'crear', 'mas' o null, y lo controla Taller para que "atrás" lo cierre.
 */
export default function Navbar({ vista, menu, setMenu, cambiarVista, onNuevoArreglo, solicitudes, handleLogout, exportarDatos }) {
  const navegar = (destino) => {
    setMenu(null);
    if (destino === 'arreglo') onNuevoArreglo();
    else cambiarVista(destino);
  };
  const activa = (item) => item.incluye.includes(vista);
  const enMas = RESTO.some(activa) || vista === 'solicitudes';
  const salirDelMenu = (accion) => () => { setMenu(null); accion(); };

  const pestania = (item) => (
    <button key={item.vista} onClick={() => navegar(item.vista)} aria-current={activa(item) ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold ${activa(item) ? 'text-oxido' : 'text-tinta-suave'}`}>
      <span className={`flex items-center justify-center w-11 h-7 rounded-full ${activa(item) ? 'bg-rosa-claro' : ''}`}><item.Icono aria-hidden="true" size={21} /></span>
      {item.nombre}
    </button>
  );

  return (
    <>
      <header className="relative z-20 max-w-6xl mx-auto mb-5 lg:mb-10 flex items-center justify-between gap-3">
        <h1 className="shrink-0">
          <button onClick={() => navegar('dashboard')} aria-label="Atelier Kamurina" className="flex items-center text-tinta"><Wordmark className="w-36 lg:w-40 h-auto" /></button>
        </h1>

        <nav aria-label="Secciones" className="hidden lg:flex items-center">
          {PRINCIPALES.map((item) => (
            <button key={item.vista} onClick={() => navegar(item.vista)} aria-current={activa(item) ? 'page' : undefined} className={`px-2.5 text-sm font-semibold border-b-2 ${activa(item) ? 'border-oxido text-tinta' : 'border-transparent text-tinta-suave hover:text-tinta'}`}>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {solicitudes > 0 && (
            <button onClick={() => navegar('solicitudes')} aria-label={`Solicitudes pendientes: ${solicitudes}`} className="flex items-center gap-1.5 px-3 rounded-full border border-linea-fuerte text-oxido text-sm font-bold">
              <Bell aria-hidden="true" size={18} />{solicitudes}
            </button>
          )}
          <button onClick={() => setMenu('crear')} className="hidden lg:flex items-center gap-1.5 bg-oxido text-white px-4 rounded-full text-sm font-bold">
            <Plus aria-hidden="true" size={18} /> Nuevo
          </button>
          <button onClick={() => setMenu('mas')} aria-label="Más opciones" className="hidden lg:flex items-center justify-center rounded-xl border border-linea-fuerte text-tinta">
            <Ellipsis aria-hidden="true" size={20} />
          </button>
        </div>
      </header>

      <nav aria-label="Secciones" className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-white border-t border-linea px-1 pb-[env(safe-area-inset-bottom)]">
        {pestania(PEDIDOS)}
        {pestania(CLIENTAS)}
        <button onClick={() => setMenu('crear')} className="flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold text-tinta">
          <span className="flex items-center justify-center w-11 h-7 rounded-full bg-oxido text-white"><Plus aria-hidden="true" size={20} /></span>
          Nuevo
        </button>
        {pestania(ARREGLOS)}
        <button onClick={() => setMenu('mas')} aria-current={enMas ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold ${enMas ? 'text-oxido' : 'text-tinta-suave'}`}>
          <span className={`flex items-center justify-center w-11 h-7 rounded-full ${enMas ? 'bg-rosa-claro' : ''}`}><Ellipsis aria-hidden="true" size={21} /></span>
          Más
        </button>
      </nav>

      {menu === 'crear' && (
        <Dialogo titulo="Crear" alCerrar={() => setMenu(null)} z="z-[60]">
          {CREAR.map((c) => <Opcion key={c.vista} {...c} onClick={() => navegar(c.vista)} />)}
        </Dialogo>
      )}
      {menu === 'mas' && (
        <Dialogo titulo="Más" alCerrar={() => setMenu(null)} z="z-[60]">
          {RESTO.map((item) => <Opcion key={item.vista} {...item} activa={activa(item)} onClick={() => navegar(item.vista)} />)}
          <Opcion nombre="Solicitudes" Icono={Bell} activa={vista === 'solicitudes'} onClick={() => navegar('solicitudes')} extra={solicitudes > 0 && <span className="text-oxido font-bold">{solicitudes}</span>} />
          <div className="pespunte my-2" />
          <Opcion nombre="Exportar datos" Icono={Download} onClick={salirDelMenu(exportarDatos)} />
          <Opcion nombre="Cerrar sesión" Icono={LogOut} className="text-peligro" onClick={salirDelMenu(handleLogout)} />
        </Dialogo>
      )}
    </>
  );
}
