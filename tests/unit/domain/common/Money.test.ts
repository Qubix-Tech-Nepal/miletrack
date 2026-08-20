import { describe, it, expect } from 'vitest';
import { Money } from '../../../../src/domain/common/Money.ts';
import { ValidationError } from '../../../../src/domain/errors/DomainError.ts';

describe('Money Value Object', () => {
  it('should initialize correctly with default USD currency', () => {
    const money = Money.fromDecimal('123.45', 'USD');
    expect(money.currency).toBe('USD');
    expect(money.toRoundedDecimal(2)).toBe(123.45);
    expect(money.toRoundedDecimalString(2)).toBe('123.45');
  });

  it('should perform exact addition and subtraction without floating-point errors', () => {
    const m1 = Money.fromDecimal('0.10', 'USD');
    const m2 = Money.fromDecimal('0.20', 'USD');
    const sum = m1.add(m2);
    expect(sum.toRoundedDecimal(2)).toBe(0.30);
    expect(sum.toRoundedDecimalString(2)).toBe('0.30');

    const diff = sum.subtract(m1);
    expect(diff.toRoundedDecimal(2)).toBe(0.20);
  });

  it('should throw error when adding different currencies', () => {
    const usd = Money.fromDecimal('10.00', 'USD');
    const eur = Money.fromDecimal('10.00', 'EUR');
    expect(() => usd.add(eur)).toThrow(ValidationError);
  });

  it('should perform Bankers Rounding (HALF_EVEN) correctly on half cents', () => {
    // Bankers rounding rounds .005 to nearest even digit:
    // 2.525 -> rounds to 2.52 (2 is even)
    // 2.535 -> rounds to 2.54 (4 is even)
    const m1 = Money.fromDecimal('2.525000', 'USD');
    expect(m1.toRoundedDecimalString(2, 'HALF_EVEN')).toBe('2.52');

    const m2 = Money.fromDecimal('2.535000', 'USD');
    expect(m2.toRoundedDecimalString(2, 'HALF_EVEN')).toBe('2.54');

    const m3 = Money.fromDecimal('1.545000', 'USD');
    expect(m3.toRoundedDecimalString(2, 'HALF_EVEN')).toBe('1.54');

    const m4 = Money.fromDecimal('1.555000', 'USD');
    expect(m4.toRoundedDecimalString(2, 'HALF_EVEN')).toBe('1.56');
  });

  it('should multiply by rates with 4-decimal precision accurately', () => {
    // 100 miles * $0.6700 / mile = $67.00
    const money = Money.fromDecimal('100.00', 'USD');
    const multiplied = money.multiply('0.6700');
    expect(multiplied.toRoundedDecimal(2)).toBe(67.00);

    // 33.33 miles * $0.6700 = 22.3311 -> rounded to 22.33
    const money2 = Money.fromDecimal('33.33', 'USD');
    const multiplied2 = money2.multiply('0.6700');
    expect(multiplied2.toRoundedDecimal(2)).toBe(22.33);
  });
});
