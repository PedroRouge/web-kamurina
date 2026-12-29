// Letras geométricas finas del logo, como polilíneas (altura de mayúscula = 100).
// Fuente única para el wordmark en pantalla, el PDF y los iconos (scripts/generar-iconos.py).
const arco = (cx, cy, rx, ry, desde, hasta, pasos = 16) =>
  Array.from({ length: pasos + 1 }, (_, i) => {
    const a = ((desde + ((hasta - desde) * i) / pasos) * Math.PI) / 180;
    return [Math.round((cx + rx * Math.cos(a)) * 10) / 10, Math.round((cy + ry * Math.sin(a)) * 10) / 10];
  });

const LETRAS = {
  K: { ancho: 66, trazos: [[[0, 0], [0, 100]], [[62, 0], [0, 58]], [[20, 39], [66, 100]]] },
  A: { ancho: 86, trazos: [[[0, 100], [43, 0], [86, 100]], [[17, 67], [69, 67]]] },
  M: { ancho: 96, trazos: [[[0, 100], [8, 0], [48, 74], [88, 0], [96, 100]]] },
  U: { ancho: 70, trazos: [[[0, 0], ...arco(35, 65, 35, 35, 180, 0), [70, 0]]] },
  R: { ancho: 60, trazos: [[[0, 100], [0, 0], [30, 0], ...arco(30, 26, 27, 26, -90, 90), [0, 52]], [[30, 52], [60, 100]]] },
  I: { ancho: 0, trazos: [[[0, 0], [0, 100]]] },
  N: { ancho: 72, trazos: [[[0, 100], [0, 0], [72, 100], [72, 0]]] }
};

const ESPACIO = 42;

export function trazarPalabra(palabra = 'KAMURINA') {
  let x = 0;
  const trazos = [];
  for (const letra of palabra) {
    const { ancho, trazos: propios } = LETRAS[letra];
    trazos.push(...propios.map((t) => t.map(([px, py]) => [px + x, py])));
    x += ancho + ESPACIO;
  }
  return { ancho: x - ESPACIO, alto: 100, trazos };
}
