/** Repite `operacion` tras cada espera; si todas fallan, lanza el último error. */
export const conReintentos = async (operacion, esperas = [500, 1500]) => {
  for (const espera of esperas) {
    try {
      return await operacion();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, espera));
    }
  }
  return operacion();
};
