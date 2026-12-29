export const CLAVE_NAVEGACION = 'kamurina-nav';

const INICIAL = { vista: 'dashboard', params: {}, filtros: {} };

export const leerNavegacion = (almacen = globalThis.sessionStorage) => {
  try {
    const guardado = JSON.parse(almacen.getItem(CLAVE_NAVEGACION));
    return guardado?.vista ? { ...INICIAL, ...guardado } : INICIAL;
  } catch {
    return INICIAL;
  }
};

export const guardarNavegacion = (estado, almacen = globalThis.sessionStorage) => {
  try {
    almacen.setItem(CLAVE_NAVEGACION, JSON.stringify(estado));
  } catch {
    // Sin almacenamiento (modo privado) la navegación sigue funcionando, solo no se recuerda.
  }
};

export const olvidarNavegacion = (almacen = globalThis.sessionStorage) => almacen.removeItem(CLAVE_NAVEGACION);
