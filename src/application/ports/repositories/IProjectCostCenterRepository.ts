import { ProjectCostCenter } from '../../../domain/accounting/ProjectCostCenter.ts';

export interface IProjectCostCenterRepository {
  findById(organizationId: string, id: string): Promise<ProjectCostCenter | null>;
  findByCode(organizationId: string, code: string): Promise<ProjectCostCenter | null>;
  listByOrganization(organizationId: string, activeOnly?: boolean): Promise<ProjectCostCenter[]>;
  save(costCenter: ProjectCostCenter): Promise<void>;
  update(costCenter: ProjectCostCenter): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
