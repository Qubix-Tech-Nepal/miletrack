import { OrganizationMember, MemberStatus } from '../../../domain/identity/OrganizationMember.ts';

export interface IOrganizationMemberRepository {
  findById(organizationId: string, id: string): Promise<OrganizationMember | null>;
  findByUser(organizationId: string, userId: string): Promise<OrganizationMember | null>;
  listByOrganization(organizationId: string, status?: MemberStatus): Promise<OrganizationMember[]>;
  save(member: OrganizationMember): Promise<void>;
  update(member: OrganizationMember): Promise<void>;
}
