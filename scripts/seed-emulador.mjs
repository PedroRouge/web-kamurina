// Datos ficticios para el emulador demo-kamurina. Habla SOLO con 127.0.0.1.
// Uso: con `npm run emu` corriendo, ejecutar `npm run seed`.
const PROYECTO = 'demo-kamurina';
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const FIRESTORE = `http://127.0.0.1:8189/v1/projects/${PROYECTO}/databases/(default)/documents`;

// Credenciales de prueba: solo existen dentro del emulador.
export const ADMIN_PRUEBA = { email: 'admin@kamurina.test', password: 'prueba-emulador-123' };
export const AJENA_PRUEBA = { email: 'ajena@kamurina.test', password: 'prueba-emulador-123' };

const pedirJson = async (url, opciones) => {
  const respuesta = await fetch(url, opciones);
  const cuerpo = await respuesta.json().catch(() => ({}));
  return { ok: respuesta.ok, cuerpo };
};

const crearUsuario = async ({ email, password }) => {
  const enviar = (accion) => pedirJson(`${AUTH}/accounts:${accion}?key=demo-api-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  let r = await enviar('signUp');
  if (!r.ok) r = await enviar('signInWithPassword');
  if (!r.ok) throw new Error(`No se pudo crear ${email}: ${JSON.stringify(r.cuerpo)}`);
  return r.cuerpo.localId;
};

const aValor = (v) => {
  if (v === null) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(aValor) } };
  return { mapValue: { fields: aCampos(v) } };
};
const aCampos = (objeto) => Object.fromEntries(Object.entries(objeto).map(([k, v]) => [k, aValor(v)]));

// "Bearer owner" salta las reglas y solo existe en el emulador.
const guardar = async (ruta, datos) => {
  const r = await pedirJson(`${FIRESTORE}/${ruta}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
    body: JSON.stringify({ fields: aCampos(datos) })
  });
  if (!r.ok) throw new Error(`No se pudo guardar ${ruta}: ${JSON.stringify(r.cuerpo)}`);
};

const dia = (desplazamiento) => {
  const f = new Date(Date.now() + desplazamiento * 86400000);
  return [f.getFullYear(), String(f.getMonth() + 1).padStart(2, '0'), String(f.getDate()).padStart(2, '0')].join('-');
};

export const sembrar = async () => {
  const uid = await crearUsuario(ADMIN_PRUEBA);
  await crearUsuario(AJENA_PRUEBA);
  await guardar(`usuarios_roles/${uid}`, { rol: 'admin', email: ADMIN_PRUEBA.email });

  await guardar('clientes/c-ana', { id: 'c-ana', nombre: 'Ana Prueba', telefono: '3435550001', medidas: { 'Contorno de Cintura': '70', 'Tiro de pantalón': '26' } });
  await guardar('clientes/c-mariana', { id: 'c-mariana', nombre: 'Mariana Prueba', telefono: '1155550002', medidas: {} });

  const base = { telefono: '3435550001', descripcionDetalle: '', tela: 'Lino crudo', foto: '', fotos: [], ocultoDashboard: false, materialesCosto: 0, manoObraCosto: 0, gastos: 0, motivoRechazo: '' };
  await guardar('pedidos/PED-001', { ...base, id: 'PED-001', createdAt: Date.now() - 40 * 86400000, clienteId: 'c-ana', cliente: 'Ana Prueba', prenda: 'Vestido de fiesta', estado: 'En confección / Pruebas', entrega: dia(-2), precio: 120000, pagado: false, pagos: [{ id: 'pg-1', monto: 40000, metodo: 'Efectivo', fecha: '1/12/2026' }] });
  await guardar('pedidos/p-2', { ...base, id: 'p-2', numero: 'PED-261228-AB12', createdAt: Date.now() - 86400000, clienteId: '', cliente: 'Ana Prueba', prenda: 'Blazer (sin vincular)', estado: 'Eligiendo telas', entrega: dia(10), precio: 0, pagado: false, pagos: [] });
  await guardar('pedidos/p-3', { ...base, id: 'p-3', createdAt: Date.now() - 2 * 86400000, clienteId: 'c-mariana', cliente: 'Mariana Prueba', telefono: '1155550002', prenda: 'Falda', estado: 'Rechazado', entrega: '', precio: 0, pagado: false, pagos: [], motivoRechazo: 'Sin turnos' });

  await guardar('telas/t-lino', { id: 't-lino', nombre: 'Lino crudo', descripcion: 'Liviano', uso: 'Vestidos', stock: '12', precio: 8500, foto: '' });
  await guardar('avios/a-cierre', { id: 'a-cierre', nombre: 'Cierre invisible', tipo: 'Cierre', centimetros: '20', cantidad: '30', precio: 900, foto: '' });
  await guardar('arreglos/r-1', { cliente: 'Vecina', descripcion: 'Dobladillo', precio: 6000, estado: 'activo', creadoEn: Date.now() });
  return { uid };
};

if (process.argv[1]?.endsWith('seed-emulador.mjs')) {
  sembrar()
    .then(({ uid }) => console.log(`Emulador sembrado. Admin ${ADMIN_PRUEBA.email} (uid ${uid}). Clave en scripts/seed-emulador.mjs`))
    .catch((error) => { console.error(error.message); process.exit(1); });
}
