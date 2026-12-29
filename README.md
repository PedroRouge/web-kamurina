# Atelier Kamurina

Aplicacion web para gestionar un atelier de indumentaria desde un solo lugar.

Atelier Kamurina centraliza clientes, medidas, pedidos, telas, avios, pagos y ganancias, con una experiencia pensada para el trabajo diario del taller.

## Que incluye

- **Panel de pedidos:** seguimiento del estado, entregas, pagos y fotos.
- **Clientes y medidas:** fichas personales e historial de pedidos.
- **Catalogos:** telas y avios con stock, precios e imagenes.
- **Calculadora:** costos de materiales, mano de obra, margen y precio final.
- **Ganancias:** resumen mensual y exportacion para imprimir.
- **Acceso de una sola administradora:** sin registro; el rol se asigna desde la consola de Firebase.
- **Respaldo:** boton "Exportar datos" (JSON).
- **Modo offline:** datos de Firestore persistidos localmente y sincronizados al recuperar conexion.
- **Fotos pendientes:** las imagenes pueden quedar en cola local y subirse automaticamente al volver Internet.

## Stack

`React` · `Vite` · `Tailwind CSS` · `Firebase Auth` · `Cloud Firestore` · `Cloudinary`

## Puesta en marcha

Requisitos: Node.js 20.19 o superior y Java 17 (emulador).

```bash
npm install
```

Desarrollo sin tocar datos reales (emulador `demo-kamurina`, Cloudinary simulado), en tres terminales:

```bash
npm run emu       # Auth (9099) y Firestore (8189)
npm run seed      # usuarios y datos ficticios (credenciales en scripts/seed-emulador.mjs)
npm run dev:emu   # http://localhost:3000
```

## Comandos

```bash
npm run dev       # Desarrollo con recarga automatica
npm run build     # Build de produccion
npm run preview   # Vista previa del build
npm run lint      # Revision estatica del codigo
npm test          # Pruebas unitarias
npm run test:rules # Reglas y servicios contra el emulador (cerrar `npm run emu` antes)
npm run build:emu # Build contra el emulador, para `npm run preview -- --mode emulador`
```

## Seguridad

Las reglas estan en [`firestore.rules`](firestore.rules): solo entra quien tiene `usuarios_roles/{uid}.rol == "admin"`. **Antes de publicar seguir el orden de [`PASOS-MANUALES.md`](PASOS-MANUALES.md)**.

Las variables de entorno no deben subirse al repositorio. Usar `.env.example` como referencia.

## Offline, en la practica

La app necesita una primera visita con conexion para descargar sus recursos y una primera autenticacion. Luego puede abrirse sin Wi-Fi con los datos previamente sincronizados. Las operaciones pendientes se envian cuando vuelve Internet.

La subida definitiva a Cloudinary requiere conexion, aunque la foto queda guardada localmente hasta poder sincronizarla.

## Estructura principal

```text
src/
  components/   Interfaz compartida y modales
  constants/    Configuracion y medidas
  services/     Firebase, Cloudinary y cola offline
  utils/        Helpers y compresion de imagenes
  views/        Pantallas de la aplicacion
public/         Manifest y service worker
```

## Release actual

Version estable: `v1.8.0`
