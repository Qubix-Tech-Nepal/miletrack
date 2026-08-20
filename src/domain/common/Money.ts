import { ValidationError } from '../errors/DomainError.ts';

export type RoundingMode = 'HALF_EVEN' | 'HALF_UP' | 'FLOOR' | 'CEIL';

/**
 * Money Value Object
 * Implements high-precision financial arithmetic without JavaScript floating-point errors.
 * Uses integer cents / scaled arithmetic for exact precision and supports Bankers Rounding (HALF_EVEN).
 */
export class Money {
  // Amount stored in micro-units (1/10000 of a cent or 1/1,000,000 of a unit) to maintain exact math
  private static readonly SCALE = 1_000_000n;
  private readonly _microUnits: bigint;
  private readonly _currency: string;

  private constructor(microUnits: bigint, currency: string) {
    this._microUnits = microUnits;
    this._currency = currency.toUpperCase().trim();
    if (!this._currency || this._currency.length !== 3) {
      throw new ValidationError(`Invalid ISO currency code '${currency}'. Must be 3 uppercase letters.`);
    }
    Object.freeze(this);
  }

  public get currency(): string {
    return this._currency;
  }

  /**
   * Constructs Money from a decimal number or string with optional currency (defaults to USD).
   */
  public static fromDecimal(amount: number | string, currency = 'USD'): Money {
    const str = typeof amount === 'number' ? amount.toFixed(6) : amount.trim();
    if (!/^-?\d+(\.\d+)?$/.test(str)) {
      throw new ValidationError(`Invalid decimal string for Money: '${amount}'`);
    }

    const [integerPart, fractionalPart = ''] = str.split('.');
    const isNegative = str.startsWith('-');
    const cleanInteger = BigInt(integerPart);

    // Pad fractional part to 6 decimal places (microUnits)
    const paddedFraction = fractionalPart.padEnd(6, '0').slice(0, 6);
    const fractionBigInt = BigInt(paddedFraction);

    let totalMicros: bigint;
    if (isNegative) {
      totalMicros = cleanInteger * Money.SCALE - fractionBigInt;
    } else {
      totalMicros = cleanInteger * Money.SCALE + fractionBigInt;
    }

    return new Money(totalMicros, currency);
  }

  public static zero(currency = 'USD'): Money {
    return new Money(0n, currency);
  }

  public add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this._microUnits + other._microUnits, this._currency);
  }

  public subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this._microUnits - other._microUnits, this._currency);
  }

  /**
   * Multiplies money by a numeric or string factor (e.g. rate per mile).
   */
  public multiply(factor: number | string): Money {
    const factorStr = typeof factor === 'number' ? factor.toFixed(6) : factor.trim();
    const [intPart, fracPart = ''] = factorStr.split('.');
    const isNegative = factorStr.startsWith('-');
    const factorScaled = BigInt(intPart) * Money.SCALE + (isNegative ? -BigInt(fracPart.padEnd(6, '0').slice(0, 6)) : BigInt(fracPart.padEnd(6, '0').slice(0, 6)));
    
    // Multiply then divide by SCALE
    const product = (this._microUnits * factorScaled) / Money.SCALE;
    return new Money(product, this._currency);
  }

  public equals(other: Money): boolean {
    if (!other || this._currency !== other._currency) {
      return false;
    }
    return this._microUnits === other._microUnits;
  }

  public compareTo(other: Money): number {
    this.assertSameCurrency(other);
    if (this._microUnits < other._microUnits) return -1;
    if (this._microUnits > other._microUnits) return 1;
    return 0;
  }

  public isZero(): boolean {
    return this._microUnits === 0n;
  }

  public isPositive(): boolean {
    return this._microUnits > 0n;
  }

  public isNegative(): boolean {
    return this._microUnits < 0n;
  }

  /**
   * Returns rounded decimal value as number using Half-Even (Bankers Rounding).
   * Bankers rounding rounds half values (.005) to the nearest even number.
   */
  public toRoundedDecimal(decimals = 2, roundingMode: RoundingMode = 'HALF_EVEN'): number {
    const str = this.toRoundedDecimalString(decimals, roundingMode);
    return parseFloat(str);
  }

  /**
   * Returns string representation rounded using Half-Even (Bankers Rounding).
   */
  public toRoundedDecimalString(decimals = 2, roundingMode: RoundingMode = 'HALF_EVEN'): string {
    const isNegative = this._microUnits < 0n;
    const absMicros = isNegative ? -this._microUnits : this._microUnits;

    // Unit scale for target decimals: e.g. for 2 decimals, scale is 10,000 micros per cent
    const divisor = 10n ** BigInt(6 - decimals);
    const quotient = absMicros / divisor;
    const remainder = absMicros % divisor;
    const half = divisor / 2n;

    let rounded = quotient;

    if (roundingMode === 'HALF_EVEN') {
      if (remainder > half) {
        rounded += 1n;
      } else if (remainder === half) {
        // Round to even: if quotient is odd, add 1; if even, stay
        if (quotient % 2n !== 0n) {
          rounded += 1n;
        }
      }
    } else if (roundingMode === 'HALF_UP') {
      if (remainder >= half) {
        rounded += 1n;
      }
    } else if (roundingMode === 'CEIL') {
      if (remainder > 0n) {
        rounded += 1n;
      }
    }

    const integerPart = rounded / (10n ** BigInt(decimals));
    const fractionPart = rounded % (10n ** BigInt(decimals));

    const sign = isNegative ? '-' : '';
    return `${sign}${integerPart.toString()}.${fractionPart.toString().padStart(decimals, '0')}`;
  }

  public toExactString(): string {
    const isNegative = this._microUnits < 0n;
    const absMicros = isNegative ? -this._microUnits : this._microUnits;
    const integerPart = absMicros / Money.SCALE;
    const fractionPart = absMicros % Money.SCALE;
    const sign = isNegative ? '-' : '';
    return `${sign}${integerPart.toString()}.${fractionPart.toString().padStart(6, '0')}`;
  }

  private assertSameCurrency(other: Money): void {
    if (!other || this._currency !== other._currency) {
      throw new ValidationError(
        `Currency mismatch: Cannot operate on ${this._currency} and ${other ? other._currency : 'undefined'}`
      );
    }
  }
}
