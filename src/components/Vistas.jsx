import EstadoDatos from './EstadoDatos';
import { RECHAZADO } from '../constants/estados';
import DashboardView from '../views/DashboardView';
import SolicitudesView from '../views/SolicitudesView';
import DetallePedidoView from '../views/DetallePedidoView';
import NuevoPedidoView from '../views/NuevoPedidoView';
import ClientesView from '../views/ClientesView';
import NuevoClienteView from '../views/NuevoClienteView';
import EditarClienteView from '../views/EditarClienteView';
import DetalleClienteView from '../views/DetalleClienteView';
import CatalogoTelasView from '../views/CatalogoTelasView';
import NuevaTelaView from '../views/NuevaTelaView';
import CatalogoAviosView from '../views/CatalogoAviosView';
import NuevoAvioView from '../views/NuevoAvioView';
import CalculadoraView from '../views/CalculadoraView';
import GananciasView from '../views/GananciasView';
import ArreglosView from '../views/ArreglosView';

const COLECCIONES = {
  dashboard: ['pedidos', 'clientes', 'arreglos'],
  solicitudes: ['pedidos'],
  'detalle-pedido': ['pedidos', 'clientes', 'telas'],
  'nuevo-pedido': ['clientes', 'telas'],
  clientes: ['clientes', 'pedidos'],
  'detalle-cliente': ['clientes', 'pedidos'],
  'editar-cliente': ['clientes', 'pedidos'],
  'nuevo-cliente': [],
  catalogo: ['telas'],
  'nueva-tela': [],
  'catalogo-avios': ['avios'],
  'nuevo-avio': [],
  calculadora: ['telas', 'pedidos'],
  ganancias: ['pedidos', 'arreglos'],
  arreglos: ['arreglos']
};

function NoEncontrado({ ir }) {
  return (
    <div className="py-20 text-center text-stone-400 text-sm space-y-4">
      <p>Ese registro ya no existe. Puede que se haya borrado desde otro dispositivo.</p>
      <button onClick={() => ir('dashboard')} className="tap-target bg-cinta text-stone-950 font-bold px-4 rounded-xl">Ir a pedidos</button>
    </div>
  );
}

export default function Vistas({ ctx }) {
  const { vista: pedida, params, datos, ir } = ctx;
  const vista = pedida in COLECCIONES ? pedida : 'dashboard';
  const clientes = datos.clientes.datos;
  const pedidos = datos.pedidos.datos;
  const pedido = pedidos.find((p) => p.id === params.pedidoId);
  const cliente = clientes.find((c) => c.id === params.clienteId);

  const comunes = {
    ir, volver: ctx.volver, filtros: ctx.filtros, setFiltro: ctx.setFiltro,
    pedirConfirmacion: ctx.pedirConfirmacion, mostrarToast: ctx.mostrarToast,
    conEspera: ctx.conEspera, setFotoAmpliada: ctx.setFotoAmpliada,
    abrirPago: ctx.pagos.abrir, eliminarPago: ctx.pagos.eliminar
  };
  const formulario = {
    ...comunes, formRef: ctx.formRef, marcarSucio: ctx.marcarSucio,
    alGuardado: ctx.marcarGuardado, acciones: ctx.acciones.clientes
  };

  const contenido = () => {
    switch (vista) {
      case 'solicitudes':
        return <SolicitudesView solicitudes={ctx.solicitudes} alRechazar={ctx.alRechazar} acciones={ctx.acciones.pedidos} />;
      case 'detalle-pedido':
        return pedido
          ? <DetallePedidoView {...comunes} pedido={pedido} telas={datos.telas.datos} clientes={clientes} acciones={ctx.acciones.pedidos} />
          : <NoEncontrado ir={ir} />;
      case 'nuevo-pedido':
        return <NuevoPedidoView {...comunes} key={params.clienteId || 'nuevo'} clienteId={params.clienteId} clientes={clientes} telas={datos.telas.datos} crear={ctx.acciones.pedidos.crear} />;
      case 'clientes':
        return <ClientesView {...comunes} clientes={clientes} pedidos={pedidos} />;
      case 'nuevo-cliente':
        return <NuevoClienteView {...formulario} />;
      case 'editar-cliente':
        return cliente ? <EditarClienteView {...formulario} cliente={cliente} /> : <NoEncontrado ir={ir} />;
      case 'detalle-cliente':
        return cliente
          ? <DetalleClienteView {...comunes} cliente={cliente} clientes={clientes} pedidos={pedidos} acciones={ctx.acciones.clientes} accionesPedido={ctx.acciones.pedidos} />
          : <NoEncontrado ir={ir} />;
      case 'catalogo':
        return <CatalogoTelasView {...comunes} telas={datos.telas.datos} acciones={ctx.acciones.catalogo.telas} onBorrar={ctx.borrarTela} />;
      case 'nueva-tela':
        return <NuevaTelaView {...comunes} acciones={ctx.acciones.catalogo.telas} />;
      case 'catalogo-avios':
        return <CatalogoAviosView {...comunes} avios={datos.avios.datos} acciones={ctx.acciones.catalogo.avios} onBorrar={ctx.borrarAvio} />;
      case 'nuevo-avio':
        return <NuevoAvioView {...comunes} acciones={ctx.acciones.catalogo.avios} />;
      case 'calculadora':
        return <CalculadoraView {...comunes} calc={ctx.calc} setCalc={ctx.setCalc} telas={datos.telas.datos} pedidos={ctx.pedidosParaCalculadora} acciones={ctx.acciones.pedidos} />;
      case 'ganancias':
        return <GananciasView {...comunes} resumen={ctx.resumen} exportarReportePDF={ctx.exportarPDF} isPdfExporting={ctx.exportandoPDF} pedidosSinPrecio={ctx.pedidosSinPrecio} rechazados={pedidos.filter((p) => p.estado === RECHAZADO)} />;
      case 'arreglos':
        return <ArreglosView {...comunes} arreglos={datos.arreglos.datos} formAbierto={ctx.formArregloAbierto} setFormAbierto={ctx.setFormArregloAbierto} acciones={ctx.acciones.arreglos} />;
      default:
        return (
          <DashboardView
            {...comunes}
            totalPedidosActivos={ctx.totalPedidosActivos}
            cobradoDelMes={ctx.cobradoDelMes}
            pedidos={pedidos}
            clientes={clientes}
            arreglos={datos.arreglos.datos}
            acciones={ctx.acciones.pedidos}
          />
        );
    }
  };

  return <EstadoDatos colecciones={COLECCIONES[vista].map((c) => datos[c])}>{contenido()}</EstadoDatos>;
}
