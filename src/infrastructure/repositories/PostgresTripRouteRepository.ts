import type { ITripRouteRepository } from '../../application/ports/repositories/ITripRouteRepository';
import { TripRoute } from '../../domain/travel/TripRoute';
import { Distance, DistanceUnit } from '../../domain/common/Distance';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTripRouteRepository extends BasePostgresRepository implements ITripRouteRepository {
  private mapRowToEntity(row: any): TripRoute {
    const unit: DistanceUnit = row.distance_unit || 'MILES';
    const distance = Distance.from(this.toNumber(row.calculated_distance), unit);

    return new TripRoute({
      id: row.id,
      tripId: row.trip_id,
      routingProvider: row.routing_provider,
      calculatedDistance: distance,
      calculatedDurationSeconds: row.calculated_duration_seconds ? Number(row.calculated_duration_seconds) : null,
      encodedPolyline: row.encoded_polyline,
      rawResponse: typeof row.raw_response === 'object' && row.raw_response !== null ? row.raw_response : null,
      calculatedAt: this.toDate(row.calculated_at) || new Date(),
    });
  }

  public async findByTrip(tripId: string): Promise<TripRoute | null> {
    const result = await this.client.query(
      `SELECT tr.id, tr.trip_id, tr.routing_provider, tr.calculated_distance,
              tr.calculated_duration_seconds, tr.encoded_polyline, tr.raw_response,
              tr.calculated_at, t.distance_unit
       FROM trip_routes tr
       JOIN trips t ON tr.trip_id = t.id
       WHERE tr.trip_id = $1`,
      [tripId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(route: TripRoute): Promise<void> {
    await this.client.query(
      `INSERT INTO trip_routes (
         id, trip_id, routing_provider, calculated_distance,
         calculated_duration_seconds, encoded_polyline, raw_response, calculated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (trip_id)
       DO UPDATE SET
         routing_provider = EXCLUDED.routing_provider,
         calculated_distance = EXCLUDED.calculated_distance,
         calculated_duration_seconds = EXCLUDED.calculated_duration_seconds,
         encoded_polyline = EXCLUDED.encoded_polyline,
         raw_response = EXCLUDED.raw_response,
         calculated_at = EXCLUDED.calculated_at`,
      [
        route.id,
        route.tripId,
        route.routingProvider,
        route.calculatedDistance.value,
        route.calculatedDurationSeconds,
        route.encodedPolyline,
        route.rawResponse ? JSON.stringify(route.rawResponse) : null,
        route.calculatedAt,
      ]
    );
  }

  public async deleteByTrip(tripId: string): Promise<void> {
    await this.client.query(`DELETE FROM trip_routes WHERE trip_id = $1`, [tripId]);
  }
}
