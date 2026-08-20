import { TripFlag } from '../../../domain/travel/TripFlag.ts';
import { FlagSeverity, FlagStatus } from '../../../domain/travel/TripFlagEnums.ts';

export interface ITripFlagRepository {
  findById(organizationId: string, id: string): Promise<TripFlag | null>;
  listByTrip(organizationId: string, tripId: string): Promise<TripFlag[]>;
  listPendingReview(organizationId: string, severity?: FlagSeverity): Promise<TripFlag[]>;
  save(flag: TripFlag): Promise<void>;
  update(flag: TripFlag): Promise<void>;
  deleteByTrip(organizationId: string, tripId: string): Promise<void>;
}
