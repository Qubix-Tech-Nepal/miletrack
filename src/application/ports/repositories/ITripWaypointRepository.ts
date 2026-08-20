import { TripWaypoint } from '../../../domain/travel/TripWaypoint.ts';

export interface ITripWaypointRepository {
  listByTrip(tripId: string): Promise<TripWaypoint[]>;
  saveAll(tripId: string, waypoints: TripWaypoint[]): Promise<void>;
  deleteByTrip(tripId: string): Promise<void>;
}
