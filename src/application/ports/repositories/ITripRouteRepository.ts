import { TripRoute } from '../../../domain/travel/TripRoute.ts';

export interface ITripRouteRepository {
  findByTrip(tripId: string): Promise<TripRoute | null>;
  save(route: TripRoute): Promise<void>;
  deleteByTrip(tripId: string): Promise<void>;
}
