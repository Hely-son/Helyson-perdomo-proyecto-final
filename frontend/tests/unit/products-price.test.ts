import { describe, expect, it } from '@jest/globals';
import { normalizePrice } from '../../src/products/price';

// Corrección de UX fuera de ticket: normaliza el precio al formato MoneyInput del backend (string, 2 decimales, > 0, hasta 10 enteros).
describe('normalizePrice', () => {
  it.each([
    ['1250', '1250.00'],
    ['12.5', '12.50'],
    ['1250,5', '1250.50'],
    ['  99.99 ', '99.99'],
    ['0,25', '0.25'],
    ['1250.00', '1250.00'],
    ['1234567890', '1234567890.00'],
  ])('normaliza %j a %j', (raw, expected) => {
    expect(normalizePrice(raw)).toBe(expected);
  });

  it.each(['', '  ', 'abc', '12.345', '0', '0.00', '0,0', '-5', '12345678901', '1.2.3', '1e3', '.5', '5.'])(
    'devuelve null para %j',
    (raw) => {
      expect(normalizePrice(raw)).toBeNull();
    },
  );
});
