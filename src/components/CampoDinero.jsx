import { useState } from 'react';
import { formatearMoneda, parseNumero } from '../domain/numeros';

const vistaPrevia = (texto) => {
  if (!String(texto).trim()) return '';
  return Number.isNaN(parseNumero(texto, NaN)) ? 'No es un número válido' : formatearMoneda(texto);
};

/** Importe en formato es-AR ("15.000" son quince mil) con vista previa de lo que se va a guardar. */
export default function CampoDinero({ value, defaultValue = '', onChange, ...props }) {
  const [interno, setInterno] = useState(defaultValue);
  const controlado = value !== undefined;
  const texto = controlado ? value : interno;

  return (
    <div>
      <input
        type="text"
        inputMode="decimal"
        value={texto}
        onChange={(e) => {
          if (!controlado) setInterno(e.target.value);
          onChange?.(e);
        }}
        {...props}
      />
      <span aria-live="polite" className="block text-[11px] text-tinta-suave pl-1 pt-1 min-h-4">{vistaPrevia(texto)}</span>
    </div>
  );
}
