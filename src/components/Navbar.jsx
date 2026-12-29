import {
  Bell, Calculator, ClipboardPlus, Download, Ellipsis, LogOut, Plus, Scissors, Shirt,
  Spool, SwatchBook, UserPlus, Users, Wallet
} from 'lucide-react';
import Dialogo from './modals/Dialogo';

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

function Opcion({ nombre, Icono, activa, onClick, extra, className = 'text-stone-200' }) {
  return (
    <button onClick={onClick} aria-current={activa ? 'page' : undefined} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left font-medium hover:bg-stone-800 ${activa ? 'bg-stone-800 text-cinta' : className}`}>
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
    <button key={item.vista} onClick={() => navegar(item.vista)} aria-current={activa(item) ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold ${activa(item) ? 'text-cinta' : 'text-stone-400'}`}>
      <item.Icono aria-hidden="true" size={22} />
      {item.nombre}
    </button>
  );

  return (
    <>
      <header className="relative z-20 max-w-6xl mx-auto mb-5 lg:mb-10 flex items-center justify-between gap-3">
        <h1 className="text-xl lg:text-2xl whitespace-nowrap">
          <button onClick={() => navegar('dashboard')} className="text-stone-50">Atelier Kamurina</button>
        </h1>

        <nav aria-label="Secciones" className="hidden lg:flex items-center">
          {PRINCIPALES.map((item) => (
            <button key={item.vista} onClick={() => navegar(item.vista)} aria-current={activa(item) ? 'page' : undefined} className={`px-2.5 text-sm font-semibold border-b-2 ${activa(item) ? 'border-cinta text-stone-50' : 'border-transparent text-stone-400 hover:text-stone-100'}`}>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {solicitudes > 0 && (
            <button onClick={() => navegar('solicitudes')} aria-label={`Solicitudes pendientes: ${solicitudes}`} className="flex items-center gap-1.5 px-3 rounded-xl border border-stone-700 text-cinta text-sm font-bold">
              <Bell aria-hidden="true" size={18} />{solicitudes}
            </button>
          )}
          <button onClick={() => setMenu('crear')} className="hidden lg:flex items-center gap-1.5 bg-cinta text-stone-950 px-4 rounded-xl text-sm font-bold">
            <Plus aria-hidden="true" size={18} /> Nuevo
          </button>
          <button onClick={() => setMenu('mas')} aria-label="Más opciones" className="hidden lg:flex items-center justify-center rounded-xl border border-stone-700 text-stone-300">
            <Ellipsis aria-hidden="true" size={20} />
          </button>
        </div>
      </header>

      <nav aria-label="Secciones" className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-stone-900 border-t border-stone-800 px-1 pb-[env(safe-area-inset-bottom)]">
        {pestania(PEDIDOS)}
        {pestania(CLIENTAS)}
        <button onClick={() => setMenu('crear')} className="flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold text-stone-100">
          <span className="flex items-center justify-center w-11 h-7 rounded-full bg-cinta text-stone-950"><Plus aria-hidden="true" size={20} /></span>
          Nuevo
        </button>
        {pestania(ARREGLOS)}
        <button onClick={() => setMenu('mas')} aria-current={enMas ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold ${enMas ? 'text-cinta' : 'text-stone-400'}`}>
          <Ellipsis aria-hidden="true" size={22} />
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
          <Opcion nombre="Solicitudes" Icono={Bell} activa={vista === 'solicitudes'} onClick={() => navegar('solicitudes')} extra={solicitudes > 0 && <span className="text-cinta font-bold">{solicitudes}</span>} />
          <div className="pespunte my-2" />
          <Opcion nombre="Exportar datos" Icono={Download} onClick={salirDelMenu(exportarDatos)} />
          <Opcion nombre="Cerrar sesión" Icono={LogOut} className="text-tiza" onClick={salirDelMenu(handleLogout)} />
        </Dialogo>
      )}
    </>
  );
}
