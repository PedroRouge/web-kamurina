# Pasos manuales (los hace Pedro; el código no puede)

## A. Antes de nada: respaldo
Desplegar primero solo el botón "Exportar datos" (commit `ff572cf`, aplicable solo sobre `main` con
`git cherry-pick ff572cf`), entrar y descargar el JSON. Guardarlo fuera del repo: tiene datos personales.
No usar el export gestionado de Firestore (requiere plan pago).

## B. No dejar afuera a la dueña (EN ESTE ORDEN)
El código nuevo ya no da admin por correo: sin el documento de rol, ella ve "sin permiso".

1. Confirmar con qué cuenta entra (correo/contraseña o Google). No asumir que es el correo que figuraba en el código.
2. Consola de Firebase > Authentication > Users: copiar su UID. Si usa Google y contraseña, verificar que sea
   un solo UID (si son dos, crear el rol para cada uno).
3. Firestore > colección `usuarios_roles` > documento con ID = ese UID: campo `rol`, tipo string, valor `admin`
   (minúsculas, sin espacios).
4. Recién entonces publicar el código (si Vercel publica solo al mezclar en `main`, hacer 1-3 antes de mezclar).
   El código nuevo funciona con las reglas viejas. Ella entra, confirma que ve todo y exporta.
5. Guardar copia de las reglas actuales (consola > Firestore > Reglas) y publicar `firestore.rules`.
   Probar que entra, guarda un pedido y registra un pago.
6. Authentication > Settings > User actions: desactivar la creación de cuentas. Borrar cuentas desconocidas.
   Revisar la cuenta del correo Admin reservado: si no existe o es ajena, no hay que darle rol.

Rollback: restaurar la regla anterior desde el historial de reglas de la consola.

## C. Equipos
Tras desplegar, cerrar y reabrir la app en todos los teléfonos y computadoras: una pestaña vieja todavía
guarda el documento entero y puede pisar datos.

## D. Configuración
- Vercel: cargar las variables `VITE_*` (ver `.env.example`) y volver a desplegar. Si faltan, el build de
  producción usa la configuración pública anterior.
- Probar en el preview: ingreso con Google y subida de una foto (la CSP de `vercel.json` es nueva).
  Si algo se bloquea, la consola del navegador indica el origen.
- Cloudinary, preset sin firma: solo formatos de imagen, tamaño máximo (10 MB), carpeta `atelier-kamurina`,
  sin sobrescritura.
- Google Cloud > Credenciales: restringir la apiKey web por dominio (no es secreta).
- Opcional y gratis: App Check con reCAPTCHA v3. Cargar `VITE_RECAPTCHA_SITE_KEY`, dejar en modo monitor y
  exigir recién cuando las métricas estén limpias.

## E. Historial de git
Hubo un `.env` en el historial (commits `f16ae8f` a `f2f25f6`). Revisarlo en privado y rotar todo lo que sea
secreto (contraseñas, API secret de Cloudinary, tokens). Reescribir el historial es opcional y no reemplaza rotar.

## F. Datos
- Revisar montos absurdos, pedidos en la clienta equivocada, números repetidos y medidas de "Ancho de pecho"
  que en realidad eran contorno (volver a medir antes de cortar).
- Vincular pedidos viejos sin clienta desde las sugerencias de la ficha.

## Riesgo aceptado
`npm audit` deja 4 avisos altos por `@grpc/grpc-js`, que Firestore usa solo en Node (no viaja al navegador).
Corregirlo exige `firebase@13` (cambio mayor): no se usó `--force`.
