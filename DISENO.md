# Dirección de arte: "La etiqueta del atelier"

Concepto: la app se ve como la marca de ella, de noche. Etiqueta cosida (wordmark fino y espaciado, en crema) sobre
un ciruela-café cálido, el rosa de su "agenda abierta" como acento, la terracota de blusa y carreteles de apoyo,
hilo como separador. Las fotos de las prendas mandan.

Referencias: logo (KAMURINA geométrica fina) y su Instagram. No se usan fotos de Instagram como assets.
Único tema oscuro, sin selector (`color-scheme: dark`). Ficha impresa, reporte y PDF quedan claros (papel):
`@media print` restituye los tokens claros.

| Token | Hex | Uso | Contraste (sobre fondo / tarjeta) |
|---|---|---|---|
| papel | #1A1315 | fondo | |
| superficie / campo | #261C1F / #1F1719 | tarjetas, diálogos / campos | |
| tinta | #F4E8DD | texto | 15.2 / 13.8 |
| tinta-suave | #BFA9A1 | texto secundario | 8.3 / 7.5 |
| rosa / sobre-rosa | #E9B2BC / #2A171B | acción principal, activo, foco / texto encima | 10.2 / 9.3; encima 9.4 |
| rosa-claro / rosa-medio | #382529 / #4A3036 | selección, botón secundario / hover | |
| oxido | #E2946F | enlaces, bordes de apoyo | 7.6 / 6.9 |
| linea / linea-fuerte | #3D2E32 / #8B7175 | separadores / borde de campos | 4.1 / 3.7 |
| peligro | #FF9D94 | atraso y borrado, siempre con texto | 9.2 / 8.4 |
| exito | #93CDA2 | cobrado | 10.2 / 9.3 |

Tipografía (fontsource, local): Bodoni Moda para títulos (títulos de vista en mayúsculas como sus placas; nombres en tarjetas en caja normal),
Instrument Sans para interfaz y cifras, Sacramento solo en el login (la script de sus placas).
Wordmark: trazos propios en `src/constants/wordmark.js` (SVG, iconos PWA (monograma K) y PDF salen de ahí).

Movimiento: solo respuesta al toque (press 0.97, hoja que entra, cinta métrica). Herramienta diaria: sin reveals ni scroll effects.
