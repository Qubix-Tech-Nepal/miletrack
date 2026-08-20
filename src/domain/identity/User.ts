import { Entity } from '../common/Entity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface UserProps {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  isSuperadmin?: boolean;
  mfaEnabled?: boolean;
  mfaSecret?: string | null;
  emailVerifiedAt?: Date | null;
  lastLoginAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * User Entity represents global authentication identity.
 * It is decoupled from any single tenant organization.
 */
export class User extends Entity<string> {
  private _email: string;
  private _passwordHash: string;
  private _firstName: string;
  private _lastName: string;
  private _phoneNumber: string | null;
  private _avatarUrl: string | null;
  private _isSuperadmin: boolean;
  private _mfaEnabled: boolean;
  private _mfaSecret: string | null;
  private _emailVerifiedAt: Date | null;
  private _lastLoginAt: Date | null;

  constructor(props: UserProps) {
    super(props.id, props.createdAt, props.updatedAt);
    if (!props.email || !props.email.includes('@')) {
      throw new ValidationError(`Invalid email address: ${props.email}`);
    }
    if (!props.firstName || !props.lastName) {
      throw new ValidationError('User must have both first and last name.');
    }
    this._email = props.email.toLowerCase().trim();
    this._passwordHash = props.passwordHash;
    this._firstName = props.firstName.trim();
    this._lastName = props.lastName.trim();
    this._phoneNumber = props.phoneNumber ?? null;
    this._avatarUrl = props.avatarUrl ?? null;
    this._isSuperadmin = props.isSuperadmin ?? false;
    this._mfaEnabled = props.mfaEnabled ?? false;
    this._mfaSecret = props.mfaSecret ?? null;
    this._emailVerifiedAt = props.emailVerifiedAt ? new Date(props.emailVerifiedAt.getTime()) : null;
    this._lastLoginAt = props.lastLoginAt ? new Date(props.lastLoginAt.getTime()) : null;
  }

  public get email(): string {
    return this._email;
  }

  public get passwordHash(): string {
    return this._passwordHash;
  }

  public get firstName(): string {
    return this._firstName;
  }

  public get lastName(): string {
    return this._lastName;
  }

  public get fullName(): string {
    return `${this._firstName} ${this._lastName}`;
  }

  public get phoneNumber(): string | null {
    return this._phoneNumber;
  }

  public get avatarUrl(): string | null {
    return this._avatarUrl;
  }

  public get isSuperadmin(): boolean {
    return this._isSuperadmin;
  }

  public get mfaEnabled(): boolean {
    return this._mfaEnabled;
  }

  public get mfaSecret(): string | null {
    return this._mfaSecret;
  }

  public get emailVerifiedAt(): Date | null {
    return this._emailVerifiedAt ? new Date(this._emailVerifiedAt.getTime()) : null;
  }

  public get lastLoginAt(): Date | null {
    return this._lastLoginAt ? new Date(this._lastLoginAt.getTime()) : null;
  }

  public updateProfile(firstName: string, lastName: string, phoneNumber?: string | null, avatarUrl?: string | null): void {
    if (!firstName || !lastName) {
      throw new ValidationError('First name and last name cannot be empty.');
    }
    this._firstName = firstName.trim();
    this._lastName = lastName.trim();
    this._phoneNumber = phoneNumber ?? null;
    this._avatarUrl = avatarUrl ?? null;
    this._updatedAt = new Date();
  }

  public recordLogin(): void {
    this._lastLoginAt = new Date();
    this._updatedAt = new Date();
  }
}
