/**
 * Base generic domain Entity.
 * Identity is determined solely by the unique identifier `id`.
 */
export abstract class Entity<TId> {
  protected readonly _id: TId;
  protected readonly _createdAt: Date;
  protected _updatedAt: Date;

  constructor(id: TId, createdAt?: Date, updatedAt?: Date) {
    if (!id) {
      throw new Error('Entity must be constructed with a valid non-empty identity.');
    }
    this._id = id;
    this._createdAt = createdAt ? new Date(createdAt.getTime()) : new Date();
    this._updatedAt = updatedAt ? new Date(updatedAt.getTime()) : new Date(this._createdAt.getTime());
  }

  public get id(): TId {
    return this._id;
  }

  public get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  public get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  public equals(other?: Entity<TId> | null): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    if (!(other instanceof Entity)) {
      return false;
    }
    return this._id === other._id;
  }
}
