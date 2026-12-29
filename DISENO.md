# Dirección de arte: "La etiqueta del atelier"

Concepto: la app se ve como la marca de ella. Etiqueta cosida (wordmark fino y espaciado), papel de molde claro,
el rosa de su "agenda abierta", el óxido de la blusa y los carreteles, hilo como separador. Las fotos de las prendas mandan.

Referencias: logo (KAMURINA geométrica fina, negro sobre blanco) y su Instagram. No se usan fotos de Instagram como assets.
Crema + serif + terracota podría ser un default; acá lo fija la marca, y el protagonista es rosa + wordmark negro.

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| papel | #FBF7F4 | fondo | |
| white | #FFFFFF | tarjetas, campos | |
| tinta | #231C1A | texto | 16:1 sobre papel |
| tinta-suave | #6B5B55 | texto secundario | 6:1 |
| rosa | #F0B8C0 | rellenos y bandas; nunca texto | tinta encima 10:1 |
| rosa-claro | #FBE6E8 | selección, hover | |
| oxido | #95482A | acción principal, enlaces | blanco encima 6.6:1 |
| linea / linea-fuerte | #EBDFD9 / #9C8780 | separadores / borde de campos (3:1) | |
| peligro | #B3261E | atraso y borrado, siempre con texto | 6.5:1 |
| exito | #2F6B45 | cobrado | 6.3:1 |

Tipografía (fontsource, local): Bodoni Moda para títulos (títulos de vista en mayúsculas como sus placas; nombres en tarjetas en caja normal),
Instrument Sans para interfaz y cifras, Sacramento solo en el login (la script de sus placas).
Wordmark: trazos propios en `src/constants/wordmark.js` (SVG, iconos PWA (monograma K) y PDF salen de ahí).

Movimiento: solo respuesta al toque (press 0.97, hoja que entra, cinta métrica). Herramienta diaria: sin reveals ni scroll effects.
