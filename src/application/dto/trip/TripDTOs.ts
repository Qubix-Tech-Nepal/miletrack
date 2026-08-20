import { DistanceUnit } from '../../../domain/common/Distance.ts';
import { TripClassification, TripStatus } from '../../../domain/travel/TripStatus.ts';
import { FlagSeverity, FlagStatus } from '../../../domain/travel/TripFlagEnums.ts';

export interface WaypointInputDTO {
  sequenceOrder: number;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  arrivalTime?: string | null;
  departureTime?: string | null;
  stopReason?: string | null;
}

export interface CreateTripDTO {
  tripDate: string; // ISO date string YYYY-MM-DD
  departureAt?: string | null; // ISO timestamp
  arrivalAt?: string | null; // ISO timestamp
  originAddress: string;
  destinationAddress: string;
  originLatitude?: number | null;
  originLongitude?: number | null;
  destinationLatitude?: number | null;
  destinationLongitude?: number | null;
  manualDistance?: number | null;
  commuteDeductionDistance?: number;
  distanceUnit?: DistanceUnit;
  businessPurpose: string;
  classification?: TripClassification;
  vehicleProfileId?: string | null;
  projectCostCenterId?: string | null;
  isRoundTrip?: boolean;
  notes?: string | null;
  waypoints?: WaypointInputDTO[];
}

export interface UpdateTripDTO {
  tripDate?: string;
  departureAt?: string | null;
  arrivalAt?: string | null;
  originAddress?: string;
  destinationAddress?: string;
  originLatitude?: number | null;
  originLongitude?: number | null;
  destinationLatitude?: number | null;
  destinationLongitude?: number | null;
  manualDistance?: number | null;
  commuteDeductionDistance?: number;
  businessPurpose?: string;
  classification?: TripClassification;
  vehicleProfileId?: string | null;
  projectCostCenterId?: string | null;
  isRoundTrip?: boolean;
  notes?: string | null;
  waypoints?: WaypointInputDTO[];
}

export interface WaypointResponseDTO {
  id: string;
  sequenceOrder: number;
  address: string;
  latitude: number | null;
  longitude: number | null;
  arrivalTime: string | null;
  departureTime: string | null;
  stopReason: string | null;
}

export interface TripFlagResponseDTO {
  id: string;
  ruleKey: string;
  severity: FlagSeverity;
  status: FlagStatus;
  measuredValue: number | null;
  thresholdValue: number | null;
  explanation: string;
  reviewedByMemberId: string | null;
  reviewedAt: string | null;
  resolutionNotes: string | null;
  detectedAt: string;
}

export interface TripRouteResponseDTO {
  routingProvider: string;
  calculatedDistance: number;
  calculatedDurationSeconds: number | null;
  encodedPolyline: string | null;
  calculatedAt: string;
}

export interface TripResponseDTO {
  id: string;
  organizationId: string;
  orgMemberId: string;
  vehicleProfileId: string | null;
  projectCostCenterId: string | null;
  tripDate: string;
  departureAt: string | null;
  arrivalAt: string | null;
  originAddress: string;
  destinationAddress: string;
  originLatitude: number | null;
  originLongitude: number | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  routedDistance: number | null;
  manualDistance: number | null;
  commuteDeductionDistance: number;
  finalBillableDistance: number;
  distanceUnit: DistanceUnit;
  businessPurpose: string;
  classification: TripClassification;
  status: TripStatus;
  isRoundTrip: boolean;
  notes: string | null;
  waypoints: WaypointResponseDTO[];
  route: TripRouteResponseDTO | null;
  flags: TripFlagResponseDTO[];
  createdAt: string;
  updatedAt: string;
}
