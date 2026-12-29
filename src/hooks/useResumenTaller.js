import { useMemo } from 'react';
import { ENTREGADO, PENDIENTE, RECHAZADO } from '../constants/estados';
import { mesLocal } from '../domain/fechas';
import { parseNumero } from '../domain/numeros';
import { masRecientes } from '../domain/pedidos';
import { resumenMensual } from '../domain/reportes';

/** Cifras derivadas de pedidos y arreglos para el inicio, la calculadora y ganancias. */
export function useResumenTaller(pedidos, arreglos) {
  return useMemo(() => {
    const resumen = resumenMensual(pedidos, arreglos);
    const vigentes = pedidos.filter((p) => !p.ocultoDashboard && ![RECHAZADO, PENDIENTE].includes(p.estado));
    const activos = vigentes.filter((p) => p.estado !== ENTREGADO);
    return {
      resumen,
      cobradoDelMes: resumen[mesLocal(Date.now())]?.cobrado || 0,
      totalPedidosActivos: activos.length,
      pedidosSinPrecio: activos.filter((p) => parseNumero(p.precio) <= 0).length,
      solicitudes: pedidos.filter((p) => !p.ocultoDashboard && p.estado === PENDIENTE).sort(masRecientes),
      pedidosParaCalculadora: [...vigentes].sort(masRecientes)
    };
  }, [pedidos, arreglos]);
}
