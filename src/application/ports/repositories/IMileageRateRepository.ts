import { MileageRate } from '../../../domain/accounting/MileageRate.ts';
import { VehicleFuelType } from '../../../domain/fleet/VehicleProfile.ts';

export interface IMileageRateRepository {
  findById(organizationId: string, id: string): Promise<MileageRate | null>;
  findEffectiveRate(
    organizationId: string,
    date: Date,
    rateCode?: string,
    fuelType?: VehicleFuelType | null,
    distance?: number
  ): Promise<MileageRate | null>;
  listByOrganization(organizationId: string, activeOnly?: boolean): Promise<MileageRate[]>;
  save(rate: MileageRate): Promise<void>;
  update(rate: MileageRate): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
