import assert from 'node:assert/strict';
import test from 'node:test';
import { findVariant, formatMoney, isAvailable } from './logic.js';

test('formats money the way the shop does', () => {
  assert.equal(formatMoney(245000, 'Tk {{amount}}'), 'Tk 2,450.00');
  assert.equal(formatMoney(123456700, '৳{{ amount_no_decimals }}'), '৳1,234,567');
  assert.equal(formatMoney(245050, '{{amount_with_comma_separator}} BDT'), '2.450,50 BDT');
  assert.equal(formatMoney(0, 'Tk {{amount}}'), 'Tk 0.00');
});

test('finds variants and sold out values', () => {
  const variants = [
    { id: 1, options: ['Black', 'M'], available: true },
    { id: 2, options: ['Black', 'L'], available: false },
    { id: 3, options: ['Grey', 'M'], available: true },
  ];
  assert.equal(findVariant(variants, ['Grey', 'M']).id, 3);
  assert.equal(findVariant(variants, ['Grey', 'L']), undefined);
  assert.equal(isAvailable(variants, ['Black', 'M'], 1, 'L'), false);
  assert.equal(isAvailable(variants, ['Black', 'M'], 0, 'Grey'), true);
  assert.equal(isAvailable(variants, ['Black', 'L'], 0, 'Grey'), false);
});
