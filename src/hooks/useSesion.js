import { useEffect, useState } from 'react';
import { observarSesion } from '../services/auth';

export function useSesion() {
  const [sesion, setSesion] = useState({ estado: 'cargando', user: null });
  useEffect(() => observarSesion(setSesion), []);
  return sesion;
}
