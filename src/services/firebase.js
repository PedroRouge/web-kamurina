import { initializeApp } from 'firebase/app';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { ES_PRODUCCION, USAR_EMULADOR } from './entorno';

const env = import.meta.env;

const CONFIG_EMULADOR = {
  apiKey: 'demo-api-key',
  authDomain: 'demo-kamurina.firebaseapp.com',
  projectId: 'demo-kamurina',
  appId: 'demo-app'
};

// Configuración web pública (no es secreta). El literal solo se usa en el build de producción.
const configReal = () => ({
  apiKey: env.VITE_FIREBASE_API_KEY || (env.PROD ? 'AIzaSyAPlqfkjH85GR5w3YrYb9xGUMREdmCP1Qg' : ''),
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || (env.PROD ? 'app-atelier-defd9.firebaseapp.com' : ''),
  projectId: env.VITE_FIREBASE_PROJECT_ID || (env.PROD ? 'app-atelier-defd9' : ''),
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || (env.PROD ? 'app-atelier-defd9.firebasestorage.app' : ''),
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || (env.PROD ? '878541475060' : ''),
  appId: env.VITE_FIREBASE_APP_ID || (env.PROD ? '1:878541475060:web:808e6bedc2cafd32e4e2a1' : '')
});

export const app = initializeApp(USAR_EMULADOR ? CONFIG_EMULADOR : configReal());

// App Check (opcional): solo en producción y si está cargada la clave de reCAPTCHA v3.
if (ES_PRODUCCION && !USAR_EMULADOR && env.VITE_RECAPTCHA_SITE_KEY) {
  import('firebase/app-check')
    .then(({ initializeAppCheck, ReCaptchaV3Provider }) => initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(env.VITE_RECAPTCHA_SITE_KEY),
      isTokenAutoRefreshEnabled: true
    }))
    .catch((error) => console.warn('No se pudo iniciar App Check:', error));
}

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

if (USAR_EMULADOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
