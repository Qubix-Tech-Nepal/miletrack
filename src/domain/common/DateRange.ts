import { ValidationError } from '../errors/DomainError.ts';

/**
 * DateRange Value Object
 * Handles date intervals in UTC, ensures start <= end, and checks containment/overlaps.
 */
export class DateRange {
  private readonly _start: Date;
  private readonly _end: Date | null; // null represents an open-ended/indefinite range

  private constructor(start: Date, end: Date | null) {
    if (!start || isNaN(start.getTime())) {
      throw new ValidationError('DateRange start date must be a valid Date.');
    }
    if (end !== null && isNaN(end.getTime())) {
      throw new ValidationError('DateRange end date must be a valid Date or null.');
    }
    if (end !== null && start.getTime() > end.getTime()) {
      throw new ValidationError(
        `DateRange start (${start.toISOString()}) cannot be after end (${end.toISOString()}).`
      );
    }
    this._start = new Date(start.getTime());
    this._end = end ? new Date(end.getTime()) : null;
    Object.freeze(this);
  }

  public static create(start: Date, end: Date | null = null): DateRange {
    return new DateRange(start, end);
  }

  public get start(): Date {
    return new Date(this._start.getTime());
  }

  public get end(): Date | null {
    return this._end ? new Date(this._end.getTime()) : null;
  }

  public contains(date: Date): boolean {
    if (!date || isNaN(date.getTime())) return false;
    const time = date.getTime();
    if (time < this._start.getTime()) return false;
    if (this._end !== null && time > this._end.getTime()) return false;
    return true;
  }

  public isActiveAt(date: Date = new Date()): boolean {
    return this.contains(date);
  }

  public overlaps(other: DateRange): boolean {
    const thisEnd = this._end ? this._end.getTime() : Infinity;
    const otherEnd = other._end ? other._end.getTime() : Infinity;

    return this._start.getTime() <= otherEnd && other._start.getTime() <= thisEnd;
  }

  public equals(other?: DateRange | null): boolean {
    if (!other) return false;
    const startEqual = this._start.getTime() === other._start.getTime();
    const endEqual =
      (this._end === null && other._end === null) ||
      (this._end !== null && other._end !== null && this._end.getTime() === other._end.getTime());
    return startEqual && endEqual;
  }
}
