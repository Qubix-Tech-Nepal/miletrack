import { Permission } from '../../../domain/identity/Permission.ts';

export interface IPermissionRepository {
  findById(id: string): Promise<Permission | null>;
  findByKey(key: string): Promise<Permission | null>;
  listAll(): Promise<Permission[]>;
  listByRole(roleId: string): Promise<Permission[]>;
  assignToRole(roleId: string, permissionId: string): Promise<void>;
  removeFromRole(roleId: string, permissionId: string): Promise<void>;
}
