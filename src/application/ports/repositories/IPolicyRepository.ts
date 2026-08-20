import { Policy, PolicyScope } from '../../../domain/policy/Policy.ts';

export interface IPolicyRepository {
  findById(organizationId: string, id: string): Promise<Policy | null>;
  listByOrganization(organizationId: string, scope?: PolicyScope): Promise<Policy[]>;
  save(policy: Policy): Promise<void>;
  update(policy: Policy): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
