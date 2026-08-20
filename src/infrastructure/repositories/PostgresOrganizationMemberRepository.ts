import type { IOrganizationMemberRepository } from '../../application/ports/repositories/IOrganizationMemberRepository';
import { OrganizationMember, MemberStatus } from '../../domain/identity/OrganizationMember';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresOrganizationMemberRepository
  extends BasePostgresRepository
  implements IOrganizationMemberRepository
{
  private mapRowToEntity(row: any): OrganizationMember {
    return new OrganizationMember({
      id: row.id,
      organizationId: row.organization_id,
      userId: row.user_id,
      employeeNumber: row.employee_number,
      status: row.status as MemberStatus,
      invitationToken: row.invitation_token,
      invitationExpiresAt: this.toDate(row.invitation_expires_at),
      joinedAt: this.toDate(row.joined_at),
      deactivatedAt: this.toDate(row.deactivated_at),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<OrganizationMember | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, user_id, employee_number, status,
              invitation_token, invitation_expires_at, joined_at, deactivated_at,
              created_at, updated_at
       FROM organization_members
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByUser(organizationId: string, userId: string): Promise<OrganizationMember | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, user_id, employee_number, status,
              invitation_token, invitation_expires_at, joined_at, deactivated_at,
              created_at, updated_at
       FROM organization_members
       WHERE organization_id = $1 AND user_id = $2`,
      [organizationId, userId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string, status?: MemberStatus): Promise<OrganizationMember[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, user_id, employee_number, status,
             invitation_token, invitation_expires_at, joined_at, deactivated_at,
             created_at, updated_at
      FROM organization_members
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];

    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += ` ORDER BY created_at ASC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(member: OrganizationMember): Promise<void> {
    this.validateTenant(member.organizationId);
    await this.client.query(
      `INSERT INTO organization_members (
         id, organization_id, user_id, employee_number, status,
         invitation_token, invitation_expires_at, joined_at, deactivated_at,
         created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        member.id,
        member.organizationId,
        member.userId,
        member.employeeNumber,
        member.status,
        member.invitationToken,
        member.invitationExpiresAt,
        member.joinedAt,
        member.deactivatedAt,
        member.createdAt,
        member.updatedAt,
      ]
    );
  }

  public async update(member: OrganizationMember): Promise<void> {
    this.validateTenant(member.organizationId);
    await this.client.query(
      `UPDATE organization_members
       SET employee_number = $3,
           status = $4,
           invitation_token = $5,
           invitation_expires_at = $6,
           joined_at = $7,
           deactivated_at = $8,
           updated_at = $9
       WHERE organization_id = $1 AND id = $2`,
      [
        member.organizationId,
        member.id,
        member.employeeNumber,
        member.status,
        member.invitationToken,
        member.invitationExpiresAt,
        member.joinedAt,
        member.deactivatedAt,
        member.updatedAt,
      ]
    );
  }
}
