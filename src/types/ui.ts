export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'FINANCE' | 'COMPLIANCE_ADMIN';

export type TripClassification = 'BUSINESS' | 'PERSONAL' | 'COMMUTE' | 'MIXED';
export type TripStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REIMBURSED';
export type SubmissionStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'MANAGER_APPROVED' | 'FINANCE_APPROVED' | 'PAID' | 'REJECTED';

export interface MockTrip {
  id: string;
  tripDate: string;
  originAddress: string;
  destinationAddress: string;
  routedDistance: number;
  commuteDeduction: number;
  finalBillableDistance: number;
  distanceUnit: 'MILES' | 'KILOMETERS';
  businessPurpose: string;
  classification: TripClassification;
  status: TripStatus;
  isRoundTrip: boolean;
  vehicleName: string;
  licensePlate: string;
  costCenterCode: string;
  costCenterName: string;
  reimbursementAmount: number;
  ratePerUnit: number;
  flags: Array<{
    code: string;
    severity: 'INFO' | 'WARNING' | 'VIOLATION';
    message: string;
  }>;
  submittedReportId?: string;
  createdAt: string;
}

export interface MockSubmission {
  id: string;
  reportNumber: string;
  title: string;
  submitterName: string;
  submitterRole: string;
  submitterAvatar: string;
  periodStart: string;
  periodEnd: string;
  status: SubmissionStatus;
  tripCount: number;
  totalDistance: number;
  totalAmount: number;
  currency: string;
  managerApprovedAt?: string;
  financeApprovedAt?: string;
  paidAt?: string;
  notes?: string;
  trips: MockTrip[];
}

export interface MockVehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  fuelType: 'GASOLINE' | 'DIESEL' | 'HYBRID' | 'ELECTRIC';
  isPrimary: boolean;
  odometerReading: number;
  businessMilesYTD: number;
  personalMilesYTD: number;
}

export interface MockPolicyRule {
  id: string;
  name: string;
  code: string;
  category: 'RATE' | 'COMMUTE' | 'AUDIT' | 'RECEIPT' | 'TIME_WINDOW';
  description: string;
  thresholdValue: string;
  status: 'ACTIVE' | 'WARNING_ONLY' | 'DISABLED';
  impactCount: number;
}

export interface MockDisbursementBatch {
  id: string;
  batchNumber: string;
  status: 'PENDING' | 'EXPORTED' | 'PROCESSED' | 'FAILED';
  totalAmount: number;
  currency: string;
  itemCount: number;
  paymentMethod: 'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL' | 'WIRE_TRANSFER';
  paymentReference: string;
  createdAt: string;
  paidAt?: string;
  recipientNames: string[];
}

export interface MockTaxRecord {
  id: string;
  taxYear: number;
  employeeName: string;
  ssnMasked: string;
  totalBusinessDistance: number;
  totalReimbursedAmount: number;
  standardRateApplied: number;
  documentHash: string;
  generatedAt: string;
  status: 'VERIFIED' | 'EXPORTED';
}
