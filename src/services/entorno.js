/**
 * Decide contra qué backend habla la app. Sin fallback a producción fuera del build productivo.
 * - VITE_USE_EMULATOR=true (modo "emulador"): siempre emulador.
 * - Desarrollo/test sin VITE_FIREBASE_API_KEY: emulador.
 * - Build de producción: variables de Vercel o, si faltan, la configuración pública de siempre.
 */
const env = import.meta.env;

export const ES_PRODUCCION = Boolean(env.PROD);

export const USAR_EMULADOR =
  env.VITE_USE_EMULATOR === 'true' || (!ES_PRODUCCION && !env.VITE_FIREBASE_API_KEY);
