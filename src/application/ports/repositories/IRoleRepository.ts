import { Role } from '../../../domain/identity/Role.ts';

export interface IRoleRepository {
  findById(id: string): Promise<Role | null>;
  findByKey(organizationId: string | null, key: string): Promise<Role | null>;
  listAvailable(organizationId: string): Promise<Role[]>; // returns system roles + org-specific roles
  save(role: Role): Promise<void>;
  update(role: Role): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
