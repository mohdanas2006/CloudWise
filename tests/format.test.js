import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { formatCurrency, formatNumber, cn } from '../lib/format.js';

describe('formatCurrency', () => {
  it('formats whole INR values without decimal places', () => {
    assert.equal(formatCurrency(12500), '₹12,500');
  });

  it('formats fractional values to at most two decimal places', () => {
    assert.equal(formatCurrency(1250.5), '₹1,250.50');
  });

  it('returns a safe zero value for non-finite input', () => {
    assert.equal(formatCurrency(Number.NaN), '₹0');
    assert.equal(formatCurrency(Number.POSITIVE_INFINITY), '₹0');
  });
});

describe('formatNumber', () => {
  it('formats numbers using Indian digit grouping', () => {
    assert.equal(formatNumber(1234567), '12,34,567');
  });

  it('clamps requested decimal precision to a safe range', () => {
    assert.equal(formatNumber(1.23456789, 99), '1.234568');
    assert.equal(formatNumber(1.234, -2), '1');
  });

  it('returns zero for invalid values', () => {
    assert.equal(formatNumber('not-a-number'), '0');
  });
});

describe('cn', () => {
  it('joins non-empty class names and ignores falsey values', () => {
    assert.equal(cn('card', false, null, 'active', undefined), 'card active');
  });
});

describe('formatCurrency custom options', () => {
  it('supports an explicit currency symbol and locale selection', () => {
    assert.equal(formatCurrency(12500, '$', 'USD'), '$12,500');
  });
});

describe('formatNumber precision fallbacks', () => {
  it('uses default precision when the precision argument is not numeric', () => {
    assert.equal(formatNumber(12.345, 'invalid'), '12.3');
  });
});

describe('class name helper', () => {
  it('returns an empty string when no class names are supplied', () => {
    assert.equal(cn(), '');
  });
});

describe('currency formatting edge cases', () => {
  it('formats zero and negative values consistently', () => {
    assert.equal(formatCurrency(0), '₹0');
    assert.equal(formatCurrency(-1250), '-₹1,250');
  });
});

describe('formatNumber integer precision', () => {
  it('does not add decimal places when the input is a whole number', () => {
    assert.equal(formatNumber(2500, 4), '2,500');
  });
});
