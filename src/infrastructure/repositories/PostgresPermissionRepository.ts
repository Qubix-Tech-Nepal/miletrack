import type { IPermissionRepository } from '../../application/ports/repositories/IPermissionRepository';
import { Permission } from '../../domain/identity/Permission';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresPermissionRepository extends BasePostgresRepository implements IPermissionRepository {
  private mapRowToEntity(row: any): Permission {
    return new Permission({
      id: row.id,
      key: row.key,
      name: row.name || row.key,
      description: row.description,
      category: row.category,
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  public async findById(id: string): Promise<Permission | null> {
    const result = await this.client.query(
      `SELECT id, key, name, description, category, created_at
       FROM permissions
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByKey(key: string): Promise<Permission | null> {
    const result = await this.client.query(
      `SELECT id, key, name, description, category, created_at
       FROM permissions
       WHERE key = $1`,
      [key.trim().toUpperCase()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listAll(): Promise<Permission[]> {
    const result = await this.client.query(
      `SELECT id, key, name, description, category, created_at
       FROM permissions
       ORDER BY category ASC, key ASC`
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async listByRole(roleId: string): Promise<Permission[]> {
    const result = await this.client.query(
      `SELECT p.id, p.key, p.name, p.description, p.category, p.created_at
       FROM permissions p
       JOIN role_permissions rp ON p.id = rp.permission_id
       WHERE rp.role_id = $1
       ORDER BY p.category ASC, p.key ASC`,
      [roleId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async assignToRole(roleId: string, permissionId: string): Promise<void> {
    await this.client.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       VALUES ($1, $2)
       ON CONFLICT (role_id, permission_id) DO NOTHING`,
      [roleId, permissionId]
    );
  }

  public async removeFromRole(roleId: string, permissionId: string): Promise<void> {
    await this.client.query(
      `DELETE FROM role_permissions
       WHERE role_id = $1 AND permission_id = $2`,
      [roleId, permissionId]
    );
  }
}
