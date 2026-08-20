import { Department } from '../../../domain/organization/Department.ts';

export interface IDepartmentRepository {
  findById(organizationId: string, id: string): Promise<Department | null>;
  findByName(organizationId: string, name: string): Promise<Department | null>;
  listByOrganization(organizationId: string): Promise<Department[]>;
  save(department: Department): Promise<void>;
  update(department: Department): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
