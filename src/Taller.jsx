import { useCallback, useRef, useState } from 'react';
import Avisos from './components/Avisos';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingOverlay from './components/LoadingOverlay';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Vistas from './components/Vistas';
import ModalConfirm from './components/modals/ModalConfirm';
import ModalFotoAmpliada from './components/modals/ModalFotoAmpliada';
import ModalPago from './components/modals/ModalPago';
import ModalRechazo from './components/modals/ModalRechazo';
import { totalPagado } from './domain/pagos';
import { CALCULO_VACIO } from './domain/presupuesto';
import { ENTREGADO, RECHAZADO } from './constants/estados';
import { useArreglos } from './hooks/acciones/useArreglos';
import { useCatalogo } from './hooks/acciones/useCatalogo';
import { useClientes } from './hooks/acciones/useClientes';
import { usePagos } from './hooks/acciones/usePagos';
import { usePedidos } from './hooks/acciones/usePedidos';
import { useDatosTaller } from './hooks/useDatosTaller';
import { useDialogos } from './hooks/useDialogos';
import { useFormularioSucio } from './hooks/useFormularioSucio';
import { useFotos } from './hooks/useFotos';
import { useNavegacion } from './hooks/useNavegacion';
import { useRespaldoYSalida } from './hooks/useRespaldoYSalida';
import { useResumenTaller } from './hooks/useResumenTaller';
import { useToast } from './hooks/useToast';

export default function Taller() {
  const { mensaje, mostrarToast } = useToast();
  const datos = useDatosTaller();
  const dialogos = useDialogos();
  const { pedirConfirmacion } = dialogos;
  const formulario = useFormularioSucio(pedirConfirmacion);
  const [menu, setMenu] = useState(null);

  const fotos = useFotos(mostrarToast);
  const pagos = usePagos({ mostrarToast, pedidos: datos.pedidos.datos, arreglos: datos.arreglos.datos });
  const navegacionRef = useRef(null);
  const navegacion = useNavegacion({
    alNavegar: (destino) => formulario.frenar(navegacionRef.current.vista, () => navegacionRef.current.ir(destino.vista, destino.params, { forzar: true })),
    capaAbierta: Boolean(menu || pagos.modal.abierto || dialogos.hayAbierto),
    cerrarCapa: () => {
      if (dialogos.cerrarAbierto()) return true;
      if (pagos.modal.abierto) { pagos.cerrar(); return true; }
      if (menu) { setMenu(null); return true; }
      return false;
    },
    alRetroceder: (destino) => {
      return formulario.frenar(navegacionRef.current.vista, () => navegacionRef.current.ir(destino.vista, destino.params, { forzar: true }));
    }
  });
  navegacionRef.current = navegacion;
  const { vista, ir } = navegacion;

  const acciones = {
    pedidos: usePedidos({ mostrarToast, subirOEncolarFoto: fotos.subirOEncolarFoto, clientes: datos.clientes.datos }),
    clientes: useClientes({ mostrarToast, pedidos: datos.pedidos.datos }),
    catalogo: useCatalogo({ mostrarToast, subirOEncolarFoto: fotos.subirOEncolarFoto }),
    arreglos: useArreglos({ mostrarToast })
  };
  const cifras = useResumenTaller(datos.pedidos.datos, datos.arreglos.datos);
  const { exportar, salir } = useRespaldoYSalida({ mostrarToast, pedirConfirmacion });

  const [calc, setCalc] = useState(CALCULO_VACIO);
  const [formArregloAbierto, setFormArregloAbierto] = useState(false);
  const [exportandoPDF, setExportandoPDF] = useState(false);
  const [enEspera, setEnEspera] = useState(0);

  const conEspera = useCallback(async (operacion) => {
    setEnEspera((n) => n + 1);
    try {
      return await operacion();
    } finally {
      setEnEspera((n) => n - 1);
    }
  }, []);

  const exportarPDF = async () => {
    if (Object.keys(cifras.resumen).length === 0) return mostrarToast('No hay datos de ganancias para exportar');
    setExportandoPDF(true);
    try {
      const { exportarReportePDFNativo } = await import('./utils/exportarPDF');
      exportarReportePDFNativo(cifras.resumen);
    } catch (error) {
      console.error('Error al generar el PDF:', error);
      mostrarToast('No se pudo generar el PDF. Recargá la app y probá de nuevo.', 'error');
    } finally {
      setExportandoPDF(false);
    }
  };

  const borrarTela = (tela) => {
    const enUso = datos.pedidos.datos.filter((p) => p.tela && p.tela === tela.nombre && ![ENTREGADO, RECHAZADO].includes(p.estado)).length;
    pedirConfirmacion({
      text: enUso
        ? `La tela "${tela.nombre}" está en ${enUso} pedido(s) activo(s), que conservan el nombre. ¿Eliminarla del catálogo?`
        : `¿Eliminar la tela "${tela.nombre}" del catálogo?`,
      action: () => acciones.catalogo.telas.borrar(tela.id)
    });
  };
  const borrarAvio = (avio) => pedirConfirmacion({
    text: `¿Eliminar el avío "${avio.nombre}" del catálogo?`,
    action: () => acciones.catalogo.avios.borrar(avio.id)
  });

  const onNuevoArreglo = () => {
    ir('arreglos');
    setFormArregloAbierto(true);
  };

  const confirmarRechazo = async () => {
    const { pedidoId, motivo } = dialogos.rechazo;
    if (pedidoId && await acciones.pedidos.rechazar(pedidoId, motivo)) dialogos.cerrarRechazo();
  };

  const confirmarSalida = () => pedirConfirmacion({ text: '¿Cerrar sesión en este equipo?', confirmText: 'Cerrar sesión', action: () => salir(false) });

  const ctx = {
    ...navegacion, ...cifras, ...formulario, datos, acciones, pagos, mostrarToast, pedirConfirmacion, conEspera,
    calc, setCalc, formArregloAbierto, setFormArregloAbierto, exportarPDF, exportandoPDF,
    borrarTela, borrarAvio, onNuevoArreglo, alRechazar: dialogos.abrirRechazo, setFotoAmpliada: dialogos.setFoto
  };

  return (
    <div translate="no" className="notranslate papel min-h-screen text-stone-100 p-4 md:p-8 overflow-x-clip selection:bg-cinta selection:text-stone-950">
      <Toast message={mensaje} />
      <LoadingOverlay isSaving={enEspera > 0} />

      <Navbar
        vista={vista}
        menu={menu}
        setMenu={setMenu}
        cambiarVista={ir}
        onNuevoArreglo={onNuevoArreglo}
        solicitudes={cifras.solicitudes.length}
        handleLogout={confirmarSalida}
        exportarDatos={exportar}
      />

      <Avisos hayPendientes={datos.hayPendientes} cola={fotos.cola} sincronizar={fotos.sincronizar} descartar={fotos.descartar} pedirConfirmacion={pedirConfirmacion} />

      <main className="relative z-10 max-w-6xl mx-auto pb-28 lg:pb-10">
        <ErrorBoundary key={vista}>
          <Vistas ctx={ctx} />
        </ErrorBoundary>
      </main>

      <ModalPago pagos={pagos} />
      <ModalRechazo cobrado={totalPagado(datos.pedidos.datos.find((p) => p.id === dialogos.rechazo.pedidoId) || {})} modalRechazo={dialogos.rechazo} setModalRechazo={dialogos.setRechazo} confirmarRechazoAdmin={confirmarRechazo} />
      <ModalFotoAmpliada fotoAmpliada={dialogos.foto} setFotoAmpliada={dialogos.setFoto} />
      <ModalConfirm modalConfirm={dialogos.confirmacion} setModalConfirm={dialogos.setConfirmacion} />
    </div>
  );
}
