import type { IUserRepository } from '../../application/ports/repositories/IUserRepository';
import { User } from '../../domain/identity/User';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresUserRepository extends BasePostgresRepository implements IUserRepository {
  private mapRowToEntity(row: any): User {
    return new User({
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      firstName: row.first_name,
      lastName: row.last_name,
      phoneNumber: row.phone_number,
      avatarUrl: row.avatar_url,
      isSuperadmin: Boolean(row.is_superadmin),
      mfaEnabled: Boolean(row.mfa_enabled),
      mfaSecret: row.mfa_secret,
      emailVerifiedAt: this.toDate(row.email_verified_at),
      lastLoginAt: this.toDate(row.last_login_at),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(id: string): Promise<User | null> {
    const result = await this.client.query(
      `SELECT id, email, password_hash, first_name, last_name, phone_number, avatar_url,
              is_superadmin, mfa_enabled, mfa_secret, email_verified_at, last_login_at,
              created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByEmail(email: string): Promise<User | null> {
    const result = await this.client.query(
      `SELECT id, email, password_hash, first_name, last_name, phone_number, avatar_url,
              is_superadmin, mfa_enabled, mfa_secret, email_verified_at, last_login_at,
              created_at, updated_at
       FROM users
       WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(user: User): Promise<void> {
    await this.client.query(
      `INSERT INTO users (
         id, email, password_hash, first_name, last_name, phone_number, avatar_url,
         is_superadmin, mfa_enabled, mfa_secret, email_verified_at, last_login_at,
         created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        user.id,
        user.email,
        user.passwordHash,
        user.firstName,
        user.lastName,
        user.phoneNumber,
        user.avatarUrl,
        user.isSuperadmin,
        user.mfaEnabled,
        user.mfaSecret,
        user.emailVerifiedAt,
        user.lastLoginAt,
        user.createdAt,
        user.updatedAt,
      ]
    );
  }

  public async update(user: User): Promise<void> {
    await this.client.query(
      `UPDATE users
       SET email = $2,
           password_hash = $3,
           first_name = $4,
           last_name = $5,
           phone_number = $6,
           avatar_url = $7,
           is_superadmin = $8,
           mfa_enabled = $9,
           mfa_secret = $10,
           email_verified_at = $11,
           last_login_at = $12,
           updated_at = $13
       WHERE id = $1`,
      [
        user.id,
        user.email,
        user.passwordHash,
        user.firstName,
        user.lastName,
        user.phoneNumber,
        user.avatarUrl,
        user.isSuperadmin,
        user.mfaEnabled,
        user.mfaSecret,
        user.emailVerifiedAt,
        user.lastLoginAt,
        user.updatedAt,
      ]
    );
  }

  public async delete(id: string): Promise<void> {
    await this.client.query(`DELETE FROM users WHERE id = $1`, [id]);
  }
}
