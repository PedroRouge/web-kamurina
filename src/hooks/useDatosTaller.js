import { useColeccion } from './useColeccion';

/** Las cinco colecciones del taller, cada una con su estado de carga y error. */
export function useDatosTaller() {
  const clientes = useColeccion('clientes');
  const pedidos = useColeccion('pedidos');
  const telas = useColeccion('telas');
  const avios = useColeccion('avios');
  const arreglos = useColeccion('arreglos');
  const colecciones = { clientes, pedidos, telas, avios, arreglos };
  return { ...colecciones, hayPendientes: Object.values(colecciones).some((c) => c.hayPendientes) };
}
