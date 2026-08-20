import { Entity } from '../common/Entity.ts';
import { Distance } from '../common/Distance.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface TripRouteProps {
  id: string;
  tripId: string;
  routingProvider?: string;
  calculatedDistance: Distance;
  calculatedDurationSeconds?: number | null;
  encodedPolyline?: string | null;
  rawResponse?: Readonly<Record<string, unknown>> | null;
  calculatedAt?: Date;
}

export class TripRoute extends Entity<string> {
  private readonly _tripId: string;
  private readonly _routingProvider: string;
  private readonly _calculatedDistance: Distance;
  private readonly _calculatedDurationSeconds: number | null;
  private readonly _encodedPolyline: string | null;
  private readonly _rawResponse: Record<string, unknown> | null;
  private readonly _calculatedAt: Date;

  constructor(props: TripRouteProps) {
    super(props.id, props.calculatedAt);
    if (!props.tripId) throw new ValidationError('TripRoute must have a tripId.');
    this._tripId = props.tripId;
    this._routingProvider = props.routingProvider ?? 'GOOGLE_MAPS';
    this._calculatedDistance = props.calculatedDistance;
    this._calculatedDurationSeconds = props.calculatedDurationSeconds ?? null;
    this._encodedPolyline = props.encodedPolyline ?? null;
    this._rawResponse = props.rawResponse ? { ...props.rawResponse } : null;
    this._calculatedAt = props.calculatedAt ? new Date(props.calculatedAt.getTime()) : new Date();
  }

  public get tripId(): string {
    return this._tripId;
  }

  public get routingProvider(): string {
    return this._routingProvider;
  }

  public get calculatedDistance(): Distance {
    return this._calculatedDistance;
  }

  public get calculatedDurationSeconds(): number | null {
    return this._calculatedDurationSeconds;
  }

  public get encodedPolyline(): string | null {
    return this._encodedPolyline;
  }

  public get rawResponse(): Readonly<Record<string, unknown>> | null {
    return this._rawResponse ? Object.freeze({ ...this._rawResponse }) : null;
  }

  public get calculatedAt(): Date {
    return new Date(this._calculatedAt.getTime());
  }
}
