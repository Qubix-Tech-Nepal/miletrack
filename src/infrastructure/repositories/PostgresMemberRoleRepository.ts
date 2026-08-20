import type { IMemberRoleRepository } from '../../application/ports/repositories/IMemberRoleRepository';
import { Role } from '../../domain/identity/Role';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresMemberRoleRepository extends BasePostgresRepository implements IMemberRoleRepository {
  private mapRowToRole(row: any): Role {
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

  public async listRolesByMember(organizationId: string, orgMemberId: string): Promise<Role[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT r.id, r.organization_id, r.name, r.key, r.description, r.is_system_role, r.created_at, r.updated_at
       FROM roles r
       JOIN member_roles mr ON r.id = mr.role_id
       WHERE mr.organization_id = $1 AND mr.org_member_id = $2
       ORDER BY r.name ASC`,
      [organizationId, orgMemberId]
    );

    return result.rows.map((row) => this.mapRowToRole(row));
  }

  public async assign(organizationId: string, orgMemberId: string, roleId: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `INSERT INTO member_roles (id, organization_id, org_member_id, role_id, created_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NOW())
       ON CONFLICT (organization_id, org_member_id, role_id) DO NOTHING`,
      [organizationId, orgMemberId, roleId]
    );
  }

  public async revoke(organizationId: string, orgMemberId: string, roleId: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM member_roles
       WHERE organization_id = $1 AND org_member_id = $2 AND role_id = $3`,
      [organizationId, orgMemberId, roleId]
    );
  }
}
