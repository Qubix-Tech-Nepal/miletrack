import { PolicyAssignment } from '../../../domain/policy/PolicyAssignment.ts';

export interface IPolicyAssignmentRepository {
  findById(organizationId: string, id: string): Promise<PolicyAssignment | null>;
  listByPolicy(organizationId: string, policyId: string): Promise<PolicyAssignment[]>;
  listApplicable(
    organizationId: string,
    departmentId?: string | null,
    teamId?: string | null,
    roleId?: string | null
  ): Promise<PolicyAssignment[]>;
  save(assignment: PolicyAssignment): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
