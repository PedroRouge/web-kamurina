import { parseDecimal, parseNumero, redondear } from './numeros';

export const CALCULO_VACIO = { cm: '', costoMetro: '', avios: '', horas: '', valorHora: '', margen: '', precioPersonalizado: '' };

export const calcularPresupuesto = (calc) => {
  const materiales = redondear((parseDecimal(calc.cm) / 100) * parseNumero(calc.costoMetro) + parseNumero(calc.avios));
  const manoObra = redondear(parseDecimal(calc.horas) * parseNumero(calc.valorHora));
  const costoTotal = redondear(materiales + manoObra);
  const personalizado = parseNumero(calc.precioPersonalizado);
  const precioFinal = personalizado > 0 ? personalizado : redondear(costoTotal * (1 + parseDecimal(calc.margen) / 100));
  return { materiales, manoObra, costoTotal, precioFinal, gananciaNeta: redondear(manoObra + precioFinal - costoTotal) };
};
