import { trazarPalabra } from '../constants/wordmark';

const { ancho, alto, trazos } = trazarPalabra();
const M = 5;
const d = trazos.map((t) => `M${t.map((p) => p.join(' ')).join('L')}`).join('');

export default function Wordmark({ className = '' }) {
  return (
    <svg className={className} viewBox={`${-M} ${-M} ${ancho + M * 2} ${alto + M * 2}`} role="img" aria-label="Kamurina">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinejoin="bevel" />
    </svg>
  );
}
