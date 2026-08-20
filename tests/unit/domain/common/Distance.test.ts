import { describe, it, expect } from 'vitest';
import { Distance } from '../../../../src/domain/common/Distance.ts';
import { ValidationError } from '../../../../src/domain/errors/DomainError.ts';

describe('Distance Value Object', () => {
  it('should create distances in miles and kilometers', () => {
    const d1 = Distance.miles(50);
    expect(d1.value).toBe(50);
    expect(d1.unit).toBe('MILES');

    const d2 = Distance.kilometers(80.4672);
    expect(d2.unit).toBe('KILOMETERS');
  });

  it('should convert between miles and kilometers using standard 1.609344 factor', () => {
    const miles = Distance.miles(10);
    const inKm = miles.toUnit('KILOMETERS');
    expect(inKm.value).toBeCloseTo(16.09344, 4);

    const convertedBack = inKm.toUnit('MILES');
    expect(convertedBack.value).toBeCloseTo(10, 4);
  });

  it('should accurately calculate percentage difference', () => {
    const planned = Distance.miles(100);
    const actual = Distance.miles(120);
    expect(actual.percentageDifference(planned)).toBeCloseTo(20, 2);
  });

  it('should throw when creating negative distance', () => {
    expect(() => Distance.miles(-5)).toThrow(ValidationError);
  });
});
