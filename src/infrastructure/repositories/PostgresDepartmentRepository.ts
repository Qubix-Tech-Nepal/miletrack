import type { IDepartmentRepository } from '../../application/ports/repositories/IDepartmentRepository';
import { Department } from '../../domain/organization/Department';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresDepartmentRepository extends BasePostgresRepository implements IDepartmentRepository {
  private mapRowToEntity(row: any): Department {
    return new Department({
      id: row.id,
      organizationId: row.organization_id,
      name: row.name,
      code: row.code,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<Department | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, name, code, created_at, updated_at
       FROM departments
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByName(organizationId: string, name: string): Promise<Department | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, name, code, created_at, updated_at
       FROM departments
       WHERE organization_id = $1 AND LOWER(name) = LOWER($2)`,
      [organizationId, name.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string): Promise<Department[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, name, code, created_at, updated_at
       FROM departments
       WHERE organization_id = $1
       ORDER BY name ASC`,
      [organizationId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(department: Department): Promise<void> {
    this.validateTenant(department.organizationId);
    await this.client.query(
      `INSERT INTO departments (
         id, organization_id, name, code, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        department.id,
        department.organizationId,
        department.name,
        department.code,
        department.createdAt,
        department.updatedAt,
      ]
    );
  }

  public async update(department: Department): Promise<void> {
    this.validateTenant(department.organizationId);
    await this.client.query(
      `UPDATE departments
       SET name = $3,
           code = $4,
           updated_at = $5
       WHERE organization_id = $1 AND id = $2`,
      [
        department.organizationId,
        department.id,
        department.name,
        department.code,
        department.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM departments WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
