import { AggregateRoot, IDomainEvent } from '../common/AggregateRoot.ts';
import { Distance, DistanceUnit } from '../common/Distance.ts';
import { Coordinates } from '../common/Coordinates.ts';
import { TripStatus, TripClassification, VALID_TRIP_TRANSITIONS } from './TripStatus.ts';
import { TripWaypoint } from './TripWaypoint.ts';
import { TripRoute } from './TripRoute.ts';
import { TripFlag } from './TripFlag.ts';
import { ValidationError, StateTransitionError } from '../errors/DomainError.ts';

export interface TripProps {
  id: string;
  organizationId: string;
  orgMemberId: string;
  vehicleProfileId?: string | null;
  projectCostCenterId?: string | null;
  tripDate: Date;
  departureAt?: Date | null;
  arrivalAt?: Date | null;
  originAddress: string;
  destinationAddress: string;
  originCoordinates?: Coordinates | null;
  destinationCoordinates?: Coordinates | null;
  routedDistance?: Distance | null;
  manualDistance?: Distance | null;
  commuteDeductionDistance?: Distance;
  finalBillableDistance?: Distance;
  distanceUnit?: DistanceUnit;
  businessPurpose: string;
  classification?: TripClassification;
  status?: TripStatus;
  isRoundTrip?: boolean;
  notes?: string | null;
  waypoints?: TripWaypoint[];
  route?: TripRoute | null;
  flags?: TripFlag[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class Trip extends AggregateRoot<string> {
  private readonly _orgMemberId: string;
  private _vehicleProfileId: string | null;
  private _projectCostCenterId: string | null;
  private _tripDate: Date;
  private _departureAt: Date | null;
  private _arrivalAt: Date | null;
  private _originAddress: string;
  private _destinationAddress: string;
  private _originCoordinates: Coordinates | null;
  private _destinationCoordinates: Coordinates | null;
  private _routedDistance: Distance | null;
  private _manualDistance: Distance | null;
  private _commuteDeductionDistance: Distance;
  private _finalBillableDistance: Distance;
  private _distanceUnit: DistanceUnit;
  private _businessPurpose: string;
  private _classification: TripClassification;
  private _status: TripStatus;
  private _isRoundTrip: boolean;
  private _notes: string | null;

  private _waypoints: TripWaypoint[];
  private _route: TripRoute | null;
  private _flags: TripFlag[];

  constructor(props: TripProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);

    if (!props.orgMemberId) {
      throw new ValidationError('Trip must belong to an orgMemberId.');
    }
    if (!props.tripDate || isNaN(props.tripDate.getTime())) {
      throw new ValidationError('Trip must have a valid tripDate.');
    }
    if (!props.originAddress || props.originAddress.trim().length === 0) {
      throw new ValidationError('Trip must have an originAddress.');
    }
    if (!props.destinationAddress || props.destinationAddress.trim().length === 0) {
      throw new ValidationError('Trip must have a destinationAddress.');
    }
    if (!props.businessPurpose || props.businessPurpose.trim().length === 0) {
      throw new ValidationError('Trip must have a businessPurpose.');
    }

    if (props.departureAt && props.arrivalAt && props.departureAt > props.arrivalAt) {
      throw new ValidationError('Trip departureAt cannot be after arrivalAt.');
    }

    this._orgMemberId = props.orgMemberId;
    this._vehicleProfileId = props.vehicleProfileId ?? null;
    this._projectCostCenterId = props.projectCostCenterId ?? null;
    this._tripDate = new Date(props.tripDate.getTime());
    this._departureAt = props.departureAt ? new Date(props.departureAt.getTime()) : null;
    this._arrivalAt = props.arrivalAt ? new Date(props.arrivalAt.getTime()) : null;
    this._originAddress = props.originAddress.trim();
    this._destinationAddress = props.destinationAddress.trim();
    this._originCoordinates = props.originCoordinates ?? null;
    this._destinationCoordinates = props.destinationCoordinates ?? null;
    this._routedDistance = props.routedDistance ?? null;
    this._manualDistance = props.manualDistance ?? null;
    this._distanceUnit = props.distanceUnit ?? 'MILES';
    this._commuteDeductionDistance = props.commuteDeductionDistance ?? Distance.zero(this._distanceUnit);
    this._businessPurpose = props.businessPurpose.trim();
    this._classification = props.classification ?? 'BUSINESS';
    this._status = props.status ?? 'DRAFT';
    this._isRoundTrip = props.isRoundTrip ?? false;
    this._notes = props.notes ?? null;

    this._waypoints = props.waypoints ? [...props.waypoints] : [];
    this._route = props.route ?? null;
    this._flags = props.flags ? [...props.flags] : [];

    if (props.finalBillableDistance) {
      this._finalBillableDistance = props.finalBillableDistance;
    } else {
      this._finalBillableDistance = this.calculateBillableDistance();
    }
  }

  public get orgMemberId(): string {
    return this._orgMemberId;
  }

  public get vehicleProfileId(): string | null {
    return this._vehicleProfileId;
  }

  public get projectCostCenterId(): string | null {
    return this._projectCostCenterId;
  }

  public get tripDate(): Date {
    return new Date(this._tripDate.getTime());
  }

  public get departureAt(): Date | null {
    return this._departureAt ? new Date(this._departureAt.getTime()) : null;
  }

  public get arrivalAt(): Date | null {
    return this._arrivalAt ? new Date(this._arrivalAt.getTime()) : null;
  }

  public get originAddress(): string {
    return this._originAddress;
  }

  public get destinationAddress(): string {
    return this._destinationAddress;
  }

  public get originCoordinates(): Coordinates | null {
    return this._originCoordinates;
  }

  public get destinationCoordinates(): Coordinates | null {
    return this._destinationCoordinates;
  }

  public get routedDistance(): Distance | null {
    return this._routedDistance;
  }

  public get manualDistance(): Distance | null {
    return this._manualDistance;
  }

  public get commuteDeductionDistance(): Distance {
    return this._commuteDeductionDistance;
  }

  public get finalBillableDistance(): Distance {
    return this._finalBillableDistance;
  }

  public get distanceUnit(): DistanceUnit {
    return this._distanceUnit;
  }

  public get businessPurpose(): string {
    return this._businessPurpose;
  }

  public get classification(): TripClassification {
    return this._classification;
  }

  public get status(): TripStatus {
    return this._status;
  }

  public get isRoundTrip(): boolean {
    return this._isRoundTrip;
  }

  public get notes(): string | null {
    return this._notes;
  }

  public get waypoints(): readonly TripWaypoint[] {
    return Object.freeze([...this._waypoints]);
  }

  public get route(): TripRoute | null {
    return this._route;
  }

  public get flags(): readonly TripFlag[] {
    return Object.freeze([...this._flags]);
  }

  public get hasFatalFlags(): boolean {
    return this._flags.some(f => f.severity === 'FATAL' && f.status === 'DETECTED');
  }

  public get isEditable(): boolean {
    return this._status === 'DRAFT' || this._status === 'ATTACHED';
  }

  // --- Domain Logic & Calculations ---

  public calculateBillableDistance(): Distance {
    if (this._classification !== 'BUSINESS') {
      return Distance.zero(this._distanceUnit);
    }
    const baseDistance = this._manualDistance ?? this._routedDistance ?? Distance.zero(this._distanceUnit);
    const multiplier = this._isRoundTrip ? 2 : 1;
    const totalBase = baseDistance.value * multiplier;
    const deduction = this._commuteDeductionDistance.toUnit(this._distanceUnit).value;
    const finalVal = Math.max(0, totalBase - deduction);
    return Distance.from(finalVal, this._distanceUnit);
  }

  public updateDetails(props: {
    tripDate?: Date;
    departureAt?: Date | null;
    arrivalAt?: Date | null;
    originAddress?: string;
    destinationAddress?: string;
    originCoordinates?: Coordinates | null;
    destinationCoordinates?: Coordinates | null;
    vehicleProfileId?: string | null;
    projectCostCenterId?: string | null;
    manualDistance?: Distance | null;
    commuteDeductionDistance?: Distance;
    businessPurpose?: string;
    classification?: TripClassification;
    isRoundTrip?: boolean;
    notes?: string | null;
  }): void {
    if (!this.isEditable) {
      throw new StateTransitionError('Trip', this._status, this._status, 'Cannot edit trip that is locked, settled, or voided.');
    }

    if (props.departureAt !== undefined && props.arrivalAt !== undefined) {
      if (props.departureAt && props.arrivalAt && props.departureAt > props.arrivalAt) {
        throw new ValidationError('departureAt cannot be after arrivalAt.');
      }
    }

    if (props.tripDate) this._tripDate = new Date(props.tripDate.getTime());
    if (props.departureAt !== undefined) this._departureAt = props.departureAt ? new Date(props.departureAt.getTime()) : null;
    if (props.arrivalAt !== undefined) this._arrivalAt = props.arrivalAt ? new Date(props.arrivalAt.getTime()) : null;
    if (props.originAddress) this._originAddress = props.originAddress.trim();
    if (props.destinationAddress) this._destinationAddress = props.destinationAddress.trim();
    if (props.originCoordinates !== undefined) this._originCoordinates = props.originCoordinates;
    if (props.destinationCoordinates !== undefined) this._destinationCoordinates = props.destinationCoordinates;
    if (props.vehicleProfileId !== undefined) this._vehicleProfileId = props.vehicleProfileId;
    if (props.projectCostCenterId !== undefined) this._projectCostCenterId = props.projectCostCenterId;
    if (props.manualDistance !== undefined) this._manualDistance = props.manualDistance;
    if (props.commuteDeductionDistance !== undefined) this._commuteDeductionDistance = props.commuteDeductionDistance;
    if (props.businessPurpose) this._businessPurpose = props.businessPurpose.trim();
    if (props.classification) this._classification = props.classification;
    if (props.isRoundTrip !== undefined) this._isRoundTrip = props.isRoundTrip;
    if (props.notes !== undefined) this._notes = props.notes;

    this._finalBillableDistance = this.calculateBillableDistance();
    this._updatedAt = new Date();
  }

  public setRoute(route: TripRoute): void {
    if (!this.isEditable) {
      throw new StateTransitionError('Trip', this._status, this._status, 'Cannot update route of non-editable trip.');
    }
    this._route = route;
    this._routedDistance = route.calculatedDistance;
    this._finalBillableDistance = this.calculateBillableDistance();
    this._updatedAt = new Date();
  }

  public setWaypoints(waypoints: TripWaypoint[]): void {
    if (!this.isEditable) {
      throw new StateTransitionError('Trip', this._status, this._status, 'Cannot update waypoints of non-editable trip.');
    }
    this._waypoints = [...waypoints];
    this._updatedAt = new Date();
  }

  public addFlag(flag: TripFlag): void {
    this.assertSameTenant(flag.organizationId);
    this._flags.push(flag);
    this._updatedAt = new Date();
  }

  // --- State Machine Transitions ---

  public attachToSubmission(): void {
    this.transitionTo('ATTACHED', 'Trip attached to submission.');
  }

  public detachFromSubmission(): void {
    this.transitionTo('DRAFT', 'Trip detached from submission back to draft.');
  }

  public lockForApproval(): void {
    this.transitionTo('LOCKED', 'Trip locked for managerial/financial approval.');
  }

  public settle(): void {
    this.transitionTo('SETTLED', 'Trip reimbursement settled and disbursed.');
  }

  public void(reason: string): void {
    if (!reason || reason.trim().length === 0) {
      throw new ValidationError('Reason is required to void a trip.');
    }
    this.transitionTo('VOIDED', `Trip voided: ${reason.trim()}`);
  }

  private transitionTo(nextStatus: TripStatus, reason: string): void {
    const validNextStates = VALID_TRIP_TRANSITIONS[this._status];
    if (!validNextStates.includes(nextStatus)) {
      throw new StateTransitionError('Trip', this._status, nextStatus, reason);
    }
    const previousStatus = this._status;
    this._status = nextStatus;
    this._updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      eventName: 'TripStatusChanged',
      aggregateId: this._id,
      organizationId: this._organizationId,
      payload: {
        tripId: this._id,
        previousStatus,
        newStatus: nextStatus,
        reason,
      },
    });
  }
}
