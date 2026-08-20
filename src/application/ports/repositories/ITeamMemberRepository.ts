import { TeamMember } from '../../../domain/organization/TeamMember.ts';

export interface ITeamMemberRepository {
  findByTeamAndMember(organizationId: string, teamId: string, orgMemberId: string): Promise<TeamMember | null>;
  listByTeam(organizationId: string, teamId: string): Promise<TeamMember[]>;
  listByMember(organizationId: string, orgMemberId: string): Promise<TeamMember[]>;
  save(teamMember: TeamMember): Promise<void>;
  delete(organizationId: string, teamId: string, orgMemberId: string): Promise<void>;
}
