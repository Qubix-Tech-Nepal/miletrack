import { Trip } from '../../../domain/travel/Trip.ts';
import { TripStatus } from '../../../domain/travel/TripStatus.ts';

export interface TripQueryFilter {
  orgMemberId?: string;
  status?: TripStatus | TripStatus[];
  startDate?: Date;
  endDate?: Date;
  projectCostCenterId?: string;
  vehicleProfileId?: string;
  hasFatalFlags?: boolean;
}

export interface ITripRepository {
  findById(organizationId: string, id: string): Promise<Trip | null>;
  findWithLock(organizationId: string, id: string): Promise<Trip | null>; // Pessimistic locking (SELECT FOR UPDATE)
  list(organizationId: string, filter: TripQueryFilter, limit?: number, offset?: number): Promise<Trip[]>;
  count(organizationId: string, filter: TripQueryFilter): Promise<number>;
  save(trip: Trip): Promise<void>;
  update(trip: Trip): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
