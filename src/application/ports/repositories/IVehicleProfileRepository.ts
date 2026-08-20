import { VehicleProfile } from '../../../domain/fleet/VehicleProfile.ts';

export interface IVehicleProfileRepository {
  findById(organizationId: string, id: string): Promise<VehicleProfile | null>;
  listByMember(organizationId: string, orgMemberId: string): Promise<VehicleProfile[]>;
  findPrimaryByMember(organizationId: string, orgMemberId: string): Promise<VehicleProfile | null>;
  save(profile: VehicleProfile): Promise<void>;
  update(profile: VehicleProfile): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
