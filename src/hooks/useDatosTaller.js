import { useMemo } from 'react';
import { normalizarArreglo } from '../domain/arreglos';
import { useColeccion } from './useColeccion';

/** Las cinco colecciones del taller, cada una con su estado de carga y error. */
export function useDatosTaller() {
  const clientes = useColeccion('clientes');
  const pedidos = useColeccion('pedidos');
  const telas = useColeccion('telas');
  const avios = useColeccion('avios');
  const crudos = useColeccion('arreglos');
  const datosArreglos = useMemo(() => crudos.datos.map(normalizarArreglo), [crudos.datos]);
  const arreglos = { ...crudos, datos: datosArreglos };
  const colecciones = { clientes, pedidos, telas, avios, arreglos };
  return { ...colecciones, hayPendientes: Object.values(colecciones).some((c) => c.hayPendientes) };
}
