import { actualizar, borrar, crear } from './base';

export const crearTela = (tela) => crear('telas', tela);
export const actualizarTela = (id, cambios) => actualizar('telas', id, cambios);
export const borrarTela = (id) => borrar('telas', id);

export const crearAvio = (avio) => crear('avios', avio);
export const actualizarAvio = (id, cambios) => actualizar('avios', id, cambios);
export const borrarAvio = (id) => borrar('avios', id);
