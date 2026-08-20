import { Entity } from '../common/Entity.ts';
import { Coordinates } from '../common/Coordinates.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface TripWaypointProps {
  id: string;
  tripId: string;
  sequenceOrder: number;
  address: string;
  coordinates?: Coordinates | null;
  arrivalTime?: Date | null;
  departureTime?: Date | null;
  stopReason?: string | null;
}

export class TripWaypoint extends Entity<string> {
  private readonly _tripId: string;
  private readonly _sequenceOrder: number;
  private readonly _address: string;
  private readonly _coordinates: Coordinates | null;
  private readonly _arrivalTime: Date | null;
  private readonly _departureTime: Date | null;
  private readonly _stopReason: string | null;

  constructor(props: TripWaypointProps) {
    super(props.id);
    if (!props.tripId) throw new ValidationError('TripWaypoint must have a tripId.');
    if (!props.address || props.address.trim().length === 0) {
      throw new ValidationError('TripWaypoint address cannot be empty.');
    }
    if (props.sequenceOrder < 0) {
      throw new ValidationError('TripWaypoint sequenceOrder cannot be negative.');
    }

    this._tripId = props.tripId;
    this._sequenceOrder = props.sequenceOrder;
    this._address = props.address.trim();
    this._coordinates = props.coordinates ?? null;
    this._arrivalTime = props.arrivalTime ? new Date(props.arrivalTime.getTime()) : null;
    this._departureTime = props.departureTime ? new Date(props.departureTime.getTime()) : null;
    this._stopReason = props.stopReason ?? null;
  }

  public get tripId(): string {
    return this._tripId;
  }

  public get sequenceOrder(): number {
    return this._sequenceOrder;
  }

  public get address(): string {
    return this._address;
  }

  public get coordinates(): Coordinates | null {
    return this._coordinates;
  }

  public get arrivalTime(): Date | null {
    return this._arrivalTime ? new Date(this._arrivalTime.getTime()) : null;
  }

  public get departureTime(): Date | null {
    return this._departureTime ? new Date(this._departureTime.getTime()) : null;
  }

  public get stopReason(): string | null {
    return this._stopReason;
  }
}
