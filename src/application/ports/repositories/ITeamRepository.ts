import { Team } from '../../../domain/organization/Team.ts';

export interface ITeamRepository {
  findById(organizationId: string, id: string): Promise<Team | null>;
  listByDepartment(organizationId: string, departmentId: string): Promise<Team[]>;
  listByOrganization(organizationId: string): Promise<Team[]>;
  save(team: Team): Promise<void>;
  update(team: Team): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
