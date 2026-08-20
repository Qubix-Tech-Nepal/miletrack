import { MemberRole } from '../../../domain/identity/MemberRole.ts';
import { Role } from '../../../domain/identity/Role.ts';

export interface IMemberRoleRepository {
  listRolesByMember(organizationId: string, orgMemberId: string): Promise<Role[]>;
  assign(organizationId: string, orgMemberId: string, roleId: string): Promise<void>;
  revoke(organizationId: string, orgMemberId: string, roleId: string): Promise<void>;
}
