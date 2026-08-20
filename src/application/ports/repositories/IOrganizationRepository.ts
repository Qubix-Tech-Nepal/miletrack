import { Organization } from '../../../domain/organization/Organization.ts';

export interface IOrganizationRepository {
  findById(id: string): Promise<Organization | null>;
  findBySlug(slug: string): Promise<Organization | null>;
  save(org: Organization): Promise<void>;
  update(org: Organization): Promise<void>;
}
