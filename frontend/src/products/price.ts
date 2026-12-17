// Normaliza el precio escrito por el operador al formato que acepta el backend (MoneyInput: punto y 2 decimales, > 0,
// hasta 10 dígitos enteros). Solo formato: no aplica reglas RN-. Devuelve null si no es normalizable.
export const PRICE_MESSAGE = 'Precio válido mayor que 0, con hasta 2 decimales (ej. 1250.00).';

export function normalizePrice(raw: string): string | null {
  const match = /^(\d{1,10})(?:[.,](\d{1,2}))?$/.exec(raw.trim());
  if (!match) return null;
  const normalized = `${match[1]}.${(match[2] ?? '').padEnd(2, '0')}`;
  return /^0+\.00$/.test(normalized) ? null : normalized;
}
