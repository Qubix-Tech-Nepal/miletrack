import type { IPolicyAssignmentRepository } from '../../application/ports/repositories/IPolicyAssignmentRepository';
import { PolicyAssignment } from '../../domain/policy/PolicyAssignment';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresPolicyAssignmentRepository
  extends BasePostgresRepository
  implements IPolicyAssignmentRepository
{
  private mapRowToEntity(row: any): PolicyAssignment {
    return new PolicyAssignment({
      id: row.id,
      organizationId: row.organization_id,
      policyId: row.policy_id,
      departmentId: row.department_id,
      teamId: row.team_id,
      roleId: row.role_id,
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<PolicyAssignment | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, policy_id, department_id, team_id, role_id, created_at
       FROM policy_assignments
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByPolicy(organizationId: string, policyId: string): Promise<PolicyAssignment[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, policy_id, department_id, team_id, role_id, created_at
       FROM policy_assignments
       WHERE organization_id = $1 AND policy_id = $2
       ORDER BY created_at ASC`,
      [organizationId, policyId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async listApplicable(
    organizationId: string,
    departmentId?: string | null,
    teamId?: string | null,
    roleId?: string | null
  ): Promise<PolicyAssignment[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, policy_id, department_id, team_id, role_id, created_at
      FROM policy_assignments
      WHERE organization_id = $1
        AND (
          (department_id IS NULL AND team_id IS NULL AND role_id IS NULL)
    `;
    const params: any[] = [organizationId];

    if (departmentId) {
      params.push(departmentId);
      query += ` OR (department_id = $${params.length})`;
    }
    if (teamId) {
      params.push(teamId);
      query += ` OR (team_id = $${params.length})`;
    }
    if (roleId) {
      params.push(roleId);
      query += ` OR (role_id = $${params.length})`;
    }

    query += ` ) ORDER BY created_at ASC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(assignment: PolicyAssignment): Promise<void> {
    this.validateTenant(assignment.organizationId);
    await this.client.query(
      `INSERT INTO policy_assignments (
         id, organization_id, policy_id, department_id, team_id, role_id, created_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        assignment.id,
        assignment.organizationId,
        assignment.policyId,
        assignment.departmentId,
        assignment.teamId,
        assignment.roleId,
        assignment.createdAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM policy_assignments WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
