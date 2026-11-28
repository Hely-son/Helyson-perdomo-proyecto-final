// Clientes de demostración de la pantalla de ingreso del simulador (spec 05 §6.3 A).
//
// Copia manual de los clientes ACTIVOS de `backend/src/seed/fixtures.ts` (DEFAULT_SEED_FIXTURES.customers), que es el
// archivo de origen. No hay sincronización automática: si esos clientes cambian allí, hay que actualizar esta lista.
// `phone` son los nueve dígitos que se escriben en el campo, sin el prefijo +56.
export interface DemoCustomer {
  businessName: string;
  phone: string;
}

export const DEMO_CUSTOMERS: readonly DemoCustomer[] = [
  { businessName: 'Clínica Demo Norte', phone: '911111111' },
  { businessName: 'Farmacia Demo Centro', phone: '922222222' },
  { businessName: 'Hospital Demo Sur', phone: '933333333' },
];
