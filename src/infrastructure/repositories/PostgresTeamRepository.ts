import type { ITeamRepository } from '../../application/ports/repositories/ITeamRepository';
import { Team } from '../../domain/organization/Team';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTeamRepository extends BasePostgresRepository implements ITeamRepository {
  private mapRowToEntity(row: any): Team {
    return new Team({
      id: row.id,
      organizationId: row.organization_id,
      departmentId: row.department_id,
      name: row.name,
      leadMemberId: row.lead_member_id,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<Team | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, department_id, name, lead_member_id, created_at, updated_at
       FROM teams
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByDepartment(organizationId: string, departmentId: string): Promise<Team[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, department_id, name, lead_member_id, created_at, updated_at
       FROM teams
       WHERE organization_id = $1 AND department_id = $2
       ORDER BY name ASC`,
      [organizationId, departmentId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async listByOrganization(organizationId: string): Promise<Team[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, department_id, name, lead_member_id, created_at, updated_at
       FROM teams
       WHERE organization_id = $1
       ORDER BY name ASC`,
      [organizationId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(team: Team): Promise<void> {
    this.validateTenant(team.organizationId);
    await this.client.query(
      `INSERT INTO teams (
         id, organization_id, department_id, name, lead_member_id, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        team.id,
        team.organizationId,
        team.departmentId,
        team.name,
        team.leadMemberId,
        team.createdAt,
        team.updatedAt,
      ]
    );
  }

  public async update(team: Team): Promise<void> {
    this.validateTenant(team.organizationId);
    await this.client.query(
      `UPDATE teams
       SET department_id = $3,
           name = $4,
           lead_member_id = $5,
           updated_at = $6
       WHERE organization_id = $1 AND id = $2`,
      [
        team.organizationId,
        team.id,
        team.departmentId,
        team.name,
        team.leadMemberId,
        team.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM teams WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
