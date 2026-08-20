import type { IProjectCostCenterRepository } from '../../application/ports/repositories/IProjectCostCenterRepository';
import { ProjectCostCenter } from '../../domain/accounting/ProjectCostCenter';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresProjectCostCenterRepository
  extends BasePostgresRepository
  implements IProjectCostCenterRepository
{
  private mapRowToEntity(row: any): ProjectCostCenter {
    return new ProjectCostCenter({
      id: row.id,
      organizationId: row.organization_id,
      code: row.code,
      name: row.name,
      clientName: row.client_name,
      billable: Boolean(row.billable),
      isActive: Boolean(row.is_active),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<ProjectCostCenter | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, code, name, client_name, billable, is_active, created_at, updated_at
       FROM project_cost_centers
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByCode(organizationId: string, code: string): Promise<ProjectCostCenter | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, code, name, client_name, billable, is_active, created_at, updated_at
       FROM project_cost_centers
       WHERE organization_id = $1 AND UPPER(code) = UPPER($2)`,
      [organizationId, code.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string, activeOnly = false): Promise<ProjectCostCenter[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, code, name, client_name, billable, is_active, created_at, updated_at
      FROM project_cost_centers
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];

    if (activeOnly) {
      query += ` AND is_active = TRUE`;
    }

    query += ` ORDER BY code ASC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(costCenter: ProjectCostCenter): Promise<void> {
    this.validateTenant(costCenter.organizationId);
    await this.client.query(
      `INSERT INTO project_cost_centers (
         id, organization_id, code, name, client_name, billable, is_active, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        costCenter.id,
        costCenter.organizationId,
        costCenter.code,
        costCenter.name,
        costCenter.clientName,
        costCenter.billable,
        costCenter.isActive,
        costCenter.createdAt,
        costCenter.updatedAt,
      ]
    );
  }

  public async update(costCenter: ProjectCostCenter): Promise<void> {
    this.validateTenant(costCenter.organizationId);
    await this.client.query(
      `UPDATE project_cost_centers
       SET code = $3,
           name = $4,
           client_name = $5,
           billable = $6,
           is_active = $7,
           updated_at = $8
       WHERE organization_id = $1 AND id = $2`,
      [
        costCenter.organizationId,
        costCenter.id,
        costCenter.code,
        costCenter.name,
        costCenter.clientName,
        costCenter.billable,
        costCenter.isActive,
        costCenter.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM project_cost_centers WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
