import type { IRoleRepository } from '../../application/ports/repositories/IRoleRepository';
import { Role } from '../../domain/identity/Role';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresRoleRepository extends BasePostgresRepository implements IRoleRepository {
  private mapRowToEntity(row: any): Role {
    return new Role({
      id: row.id,
      organizationId: row.organization_id,
      name: row.name,
      key: row.key,
      description: row.description,
      isSystemRole: Boolean(row.is_system_role),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(id: string): Promise<Role | null> {
    const result = await this.client.query(
      `SELECT id, organization_id, name, key, description, is_system_role, created_at, updated_at
       FROM roles
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByKey(organizationId: string | null, key: string): Promise<Role | null> {
    let query: string;
    let params: any[];

    if (organizationId) {
      query = `
        SELECT id, organization_id, name, key, description, is_system_role, created_at, updated_at
        FROM roles
        WHERE key = $1 AND (organization_id = $2 OR organization_id IS NULL)
        ORDER BY organization_id DESC NULLS LAST
        LIMIT 1
      `;
      params = [key.trim().toUpperCase(), organizationId];
    } else {
      query = `
        SELECT id, organization_id, name, key, description, is_system_role, created_at, updated_at
        FROM roles
        WHERE key = $1 AND organization_id IS NULL
        LIMIT 1
      `;
      params = [key.trim().toUpperCase()];
    }

    const result = await this.client.query(query, params);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listAvailable(organizationId: string): Promise<Role[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, name, key, description, is_system_role, created_at, updated_at
       FROM roles
       WHERE organization_id = $1 OR organization_id IS NULL
       ORDER BY is_system_role DESC, name ASC`,
      [organizationId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(role: Role): Promise<void> {
    if (role.organizationId) {
      this.validateTenant(role.organizationId);
    }
    await this.client.query(
      `INSERT INTO roles (
         id, organization_id, name, key, description, is_system_role, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        role.id,
        role.organizationId,
        role.name,
        role.key,
        role.description,
        role.isSystemRole,
        role.createdAt,
        role.updatedAt,
      ]
    );
  }

  public async update(role: Role): Promise<void> {
    if (role.organizationId) {
      this.validateTenant(role.organizationId);
    }
    await this.client.query(
      `UPDATE roles
       SET name = $2,
           description = $3,
           updated_at = $4
       WHERE id = $1`,
      [role.id, role.name, role.description, role.updatedAt]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM roles WHERE id = $1 AND organization_id = $2 AND is_system_role = FALSE`,
      [id, organizationId]
    );
  }
}
