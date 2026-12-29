import { useState } from 'react';
import FormCliente from '../components/FormCliente';

export default function NuevoClienteView({ formRef, marcarSucio, ir, volver, acciones, alGuardado }) {
  const [id] = useState(() => crypto.randomUUID());
  return (
    <FormCliente
      titulo="Nueva Clienta"
      formRef={formRef}
      marcarSucio={marcarSucio}
      alCancelar={volver}
      alGuardar={async (datos) => {
        if (await acciones.crear({ id, ...datos })) {
          alGuardado();
          ir('clientes', {}, { forzar: true });
        }
      }}
    />
  );
}
