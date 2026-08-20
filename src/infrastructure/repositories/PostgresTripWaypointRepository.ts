import type { ITripWaypointRepository } from '../../application/ports/repositories/ITripWaypointRepository';
import { TripWaypoint } from '../../domain/travel/TripWaypoint';
import { Coordinates } from '../../domain/common/Coordinates';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTripWaypointRepository extends BasePostgresRepository implements ITripWaypointRepository {
  private mapRowToEntity(row: any): TripWaypoint {
    const coordinates =
      row.latitude !== null && row.longitude !== null
        ? Coordinates.from(this.toNumber(row.latitude), this.toNumber(row.longitude))
        : null;

    return new TripWaypoint({
      id: row.id,
      tripId: row.trip_id,
      sequenceOrder: Number(row.sequence_order),
      address: row.address,
      coordinates,
      arrivalTime: this.toDate(row.arrival_time),
      departureTime: this.toDate(row.departure_time),
      stopReason: row.stop_reason,
    });
  }

  public async listByTrip(tripId: string): Promise<TripWaypoint[]> {
    const result = await this.client.query(
      `SELECT id, trip_id, sequence_order, address, latitude, longitude,
              arrival_time, departure_time, stop_reason
       FROM trip_waypoints
       WHERE trip_id = $1
       ORDER BY sequence_order ASC`,
      [tripId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async saveAll(tripId: string, waypoints: TripWaypoint[]): Promise<void> {
    await this.deleteByTrip(tripId);

    for (const wp of waypoints) {
      await this.client.query(
        `INSERT INTO trip_waypoints (
           id, trip_id, sequence_order, address, latitude, longitude,
           arrival_time, departure_time, stop_reason
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          wp.id,
          wp.tripId,
          wp.sequenceOrder,
          wp.address,
          wp.coordinates?.latitude ?? null,
          wp.coordinates?.longitude ?? null,
          wp.arrivalTime,
          wp.departureTime,
          wp.stopReason,
        ]
      );
    }
  }

  public async deleteByTrip(tripId: string): Promise<void> {
    await this.client.query(`DELETE FROM trip_waypoints WHERE trip_id = $1`, [tripId]);
  }
}
