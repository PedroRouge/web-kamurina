import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Una caché del service worker por build: reemplaza el marcador en dist/sw.js.
const versionarServiceWorker = () => {
  let salida = 'dist'
  return {
    name: 'versionar-sw',
    apply: 'build',
    configResolved(config) {
      salida = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const ruta = resolve(salida, 'sw.js')
      if (!existsSync(ruta)) return
      const contenido = readFileSync(ruta, 'utf8').replaceAll('__BUILD_ID__', Date.now().toString(36))
      writeFileSync(ruta, contenido)
    },
  }
}

// `vite preview` usa las mismas cabeceras que Vercel, para probar la CSP antes de publicar.
const cabeceras = (mode) => {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const lista = headers.find((h) => h.source === '/(.*)').headers
  return Object.fromEntries(lista.map(({ key, value }) => [
    key,
    mode === 'emulador'
      ? value.replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:8189 http://127.0.0.1:9099")
      : value,
  ]))
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    versionarServiceWorker(),
  ],
  server: {
    port: 3000,
  },
  preview: {
    port: 3000,
    headers: cabeceras(mode),
  },
  build: {
    manifest: 'build-manifest.json',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'UNRESOLVED_IMPORT' || warning.code === 'MODULE_LEVEL_DIRECTIVE') {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase/')) {
            return 'firebase';
          }
        }
      }
    }
  }
}))
