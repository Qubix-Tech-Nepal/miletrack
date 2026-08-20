import type { ITeamMemberRepository } from '../../application/ports/repositories/ITeamMemberRepository';
import { TeamMember } from '../../domain/organization/TeamMember';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTeamMemberRepository extends BasePostgresRepository implements ITeamMemberRepository {
  private mapRowToEntity(row: any): TeamMember {
    return new TeamMember({
      organizationId: row.organization_id,
      teamId: row.team_id,
      orgMemberId: row.org_member_id,
      isPrimaryTeam: Boolean(row.is_primary_team),
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  public async findByTeamAndMember(
    organizationId: string,
    teamId: string,
    orgMemberId: string
  ): Promise<TeamMember | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT organization_id, team_id, org_member_id, is_primary_team, created_at
       FROM team_members
       WHERE organization_id = $1 AND team_id = $2 AND org_member_id = $3`,
      [organizationId, teamId, orgMemberId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByTeam(organizationId: string, teamId: string): Promise<TeamMember[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT organization_id, team_id, org_member_id, is_primary_team, created_at
       FROM team_members
       WHERE organization_id = $1 AND team_id = $2
       ORDER BY created_at ASC`,
      [organizationId, teamId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async listByMember(organizationId: string, orgMemberId: string): Promise<TeamMember[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT organization_id, team_id, org_member_id, is_primary_team, created_at
       FROM team_members
       WHERE organization_id = $1 AND org_member_id = $2
       ORDER BY is_primary_team DESC, created_at ASC`,
      [organizationId, orgMemberId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(teamMember: TeamMember): Promise<void> {
    this.validateTenant(teamMember.organizationId);
    await this.client.query(
      `INSERT INTO team_members (
         organization_id, team_id, org_member_id, is_primary_team, created_at
       ) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (organization_id, team_id, org_member_id)
       DO UPDATE SET is_primary_team = EXCLUDED.is_primary_team`,
      [
        teamMember.organizationId,
        teamMember.teamId,
        teamMember.orgMemberId,
        teamMember.isPrimaryTeam,
        teamMember.createdAt,
      ]
    );
  }

  public async delete(organizationId: string, teamId: string, orgMemberId: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM team_members
       WHERE organization_id = $1 AND team_id = $2 AND org_member_id = $3`,
      [organizationId, teamId, orgMemberId]
    );
  }
}
