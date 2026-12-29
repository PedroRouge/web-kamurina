// Sin conexión, las promesas de Firestore no resuelven hasta volver a tener red.
// Este envoltorio evita que la interfaz quede colgada (y que se reintente y duplique).

const oyentesTardios = new Set();

/** Avisa si una escritura que se dio por 'pendiente' termina rechazada. */
export const suscribirErroresTardios = (cb) => {
  oyentesTardios.add(cb);
  return () => oyentesTardios.delete(cb);
};

const notificarTardio = (error, onErrorTardio) => {
  console.error('Escritura rechazada después de darla por pendiente:', error);
  onErrorTardio?.(error);
  oyentesTardios.forEach((cb) => cb(error));
};

/**
 * @param {Promise} promesa escritura de Firestore
 * @returns {Promise<'confirmado'|'pendiente'>} rechaza si falla antes de darse por pendiente
 */
export const escribir = (promesa, { esperaMs = 1500, onErrorTardio } = {}) => {
  const sinRed = typeof navigator !== 'undefined' && navigator.onLine === false;
  return new Promise((resolve, reject) => {
    let resuelta = false;
    const temporizador = setTimeout(() => {
      resuelta = true;
      resolve('pendiente');
    }, sinRed ? 0 : esperaMs);
    promesa.then(
      () => {
        clearTimeout(temporizador);
        if (!resuelta) resolve('confirmado');
      },
      (error) => {
        clearTimeout(temporizador);
        if (resuelta) notificarTardio(error, onErrorTardio);
        else reject(error);
      }
    );
  });
};
