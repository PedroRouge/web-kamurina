import FormCliente from '../components/FormCliente';

export default function EditarClienteView({ cliente, formRef, marcarSucio, ir, volver, acciones, alGuardado }) {
  return (
    <FormCliente
      key={cliente.id}
      titulo="Editar Clienta y Medidas"
      cliente={cliente}
      formRef={formRef}
      marcarSucio={marcarSucio}
      alCancelar={volver}
      alGuardar={async (_datos, { datos, medidas }) => {
        const sinCambios = !Object.keys(datos).length && !Object.keys(medidas).length;
        if (sinCambios || await acciones.editar(cliente, datos, medidas)) {
          alGuardado();
          ir('detalle-cliente', { clienteId: cliente.id }, { forzar: true });
        }
      }}
    />
  );
}
