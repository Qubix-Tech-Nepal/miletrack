import { z } from 'zod';

export const WaypointInputSchema = z.object({
  sequenceOrder: z.number().int().min(0),
  address: z.string().min(1, 'Address cannot be empty'),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  arrivalTime: z.string().datetime({ offset: true }).nullable().optional(),
  departureTime: z.string().datetime({ offset: true }).nullable().optional(),
  stopReason: z.string().nullable().optional(),
});

export const CreateTripSchema = z.object({
  tripDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'tripDate must be in YYYY-MM-DD format'),
  departureAt: z.string().datetime({ offset: true }).nullable().optional(),
  arrivalAt: z.string().datetime({ offset: true }).nullable().optional(),
  originAddress: z.string().min(1, 'Origin address is required'),
  destinationAddress: z.string().min(1, 'Destination address is required'),
  originLatitude: z.number().min(-90).max(90).nullable().optional(),
  originLongitude: z.number().min(-180).max(180).nullable().optional(),
  destinationLatitude: z.number().min(-90).max(90).nullable().optional(),
  destinationLongitude: z.number().min(-180).max(180).nullable().optional(),
  manualDistance: z.number().min(0).nullable().optional(),
  commuteDeductionDistance: z.number().min(0).default(0),
  distanceUnit: z.enum(['MILES', 'KILOMETERS']).default('MILES'),
  businessPurpose: z.string().min(1, 'Business purpose is required'),
  classification: z.enum(['BUSINESS', 'PERSONAL', 'COMMUTE']).default('BUSINESS'),
  vehicleProfileId: z.string().uuid().nullable().optional(),
  projectCostCenterId: z.string().uuid().nullable().optional(),
  isRoundTrip: z.boolean().default(false),
  notes: z.string().nullable().optional(),
  waypoints: z.array(WaypointInputSchema).optional(),
}).refine(
  (data) => {
    if (data.departureAt && data.arrivalAt) {
      return new Date(data.departureAt) <= new Date(data.arrivalAt);
    }
    return true;
  },
  {
    message: 'departureAt cannot be after arrivalAt',
    path: ['arrivalAt'],
  }
);

export const UpdateTripSchema = z.object({
  tripDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  departureAt: z.string().datetime({ offset: true }).nullable().optional(),
  arrivalAt: z.string().datetime({ offset: true }).nullable().optional(),
  originAddress: z.string().min(1).optional(),
  destinationAddress: z.string().min(1).optional(),
  originLatitude: z.number().min(-90).max(90).nullable().optional(),
  originLongitude: z.number().min(-180).max(180).nullable().optional(),
  destinationLatitude: z.number().min(-90).max(90).nullable().optional(),
  destinationLongitude: z.number().min(-180).max(180).nullable().optional(),
  manualDistance: z.number().min(0).nullable().optional(),
  commuteDeductionDistance: z.number().min(0).optional(),
  businessPurpose: z.string().min(1).optional(),
  classification: z.enum(['BUSINESS', 'PERSONAL', 'COMMUTE']).optional(),
  vehicleProfileId: z.string().uuid().nullable().optional(),
  projectCostCenterId: z.string().uuid().nullable().optional(),
  isRoundTrip: z.boolean().optional(),
  notes: z.string().nullable().optional(),
  waypoints: z.array(WaypointInputSchema).optional(),
});
