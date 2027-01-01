import { comprimirImagen } from '../utils/imageCompressor';
import { ES_PRODUCCION, USAR_EMULADOR } from './entorno';

// Los valores literales solo se usan en el build de producción (nunca en desarrollo/test).
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || (ES_PRODUCCION ? "t3cunnct" : "");
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || (ES_PRODUCCION ? "atelier_preset_2026_2026" : "");
const CARPETA = 'atelier-kamurina';
const TAMANO_MAXIMO_ORIGINAL = 25 * 1024 * 1024;
const TAMANO_MAXIMO_SUBIDA = 10 * 1024 * 1024;
const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/avif'];
// Documento de Firestore: máximo 1 MiB. El emulador guarda la foto como data URL.
const TAMANO_MAXIMO_SIMULADO = 200 * 1024;
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAMzMzP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';

/** Lanza un Error con mensaje para la usuaria si el archivo no se puede subir. */
export const validarImagen = (archivo) => {
  if (archivo.type && !TIPOS_PERMITIDOS.includes(archivo.type)) {
    throw new Error("El archivo seleccionado no es una imagen válida");
  }
  if (archivo.size > TAMANO_MAXIMO_ORIGINAL) {
    throw new Error("La imagen supera los 25 MB");
  }
};

const aDataUrl = async (blob) => {
  if (blob.size > TAMANO_MAXIMO_SIMULADO || typeof FileReader === 'undefined') return PIXEL;
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = () => reject(lector.error);
    lector.readAsDataURL(blob);
  });
};

/**
 * Sube una imagen a Cloudinary con compresión previa, validación de tipo y timeout.
 * @param {File|Blob} archivo - Archivo de imagen a subir
 * @param {number} timeoutMs - Tiempo máximo de espera en ms (default 25s)
 * @returns {Promise<string>} URL segura de la imagen
 */
export const subirACloudinary = async (archivo, timeoutMs = 25000) => {
  if (!archivo) return "";

  validarImagen(archivo);

  // Comprimir imagen antes de la subida para acelerar la transferencia y ahorrar datos
  const archivoOptimizado = await comprimirImagen(archivo);

  // Modo emulador: subida simulada, sin red.
  if (USAR_EMULADOR) return aDataUrl(archivoOptimizado);

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error("Falta configurar Cloudinary (VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET)");
  }
  if (archivoOptimizado.size > TAMANO_MAXIMO_SUBIDA) {
    throw new Error("La imagen supera los 10 MB");
  }

  const formData = new FormData();
  formData.append("file", archivoOptimizado);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", CARPETA);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const mensaje = errorData?.error?.message || `Error del servidor de imágenes (código ${response.status})`;
      // Falla del servidor: la foto se puede encolar y reintentar.
      throw Object.assign(new Error(mensaje), { reintentable: response.status >= 500 || response.status === 429 });
    }

    const data = await response.json();
    if (data.secure_url) {
      return data.secure_url;
    } else {
      throw new Error("Respuesta inválida del servicio de imágenes");
    }
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw Object.assign(new Error("Tiempo de espera agotado al subir la imagen", { cause: error }), { reintentable: true });
    }
    console.error("Error en subida a Cloudinary:", error);
    throw error;
  }
};

