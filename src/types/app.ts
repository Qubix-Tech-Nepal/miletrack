export type AppRole = 'EMPLOYEE' | 'MANAGER' | 'FINANCE' | 'COMPLIANCE_ADMIN' | 'ORG_ADMIN';

export type DistanceUnit = 'MILES' | 'KILOMETERS';
export type FuelType = 'GASOLINE' | 'DIESEL' | 'ELECTRIC' | 'HYBRID' | 'PLUGIN_HYBRID' | 'OTHER';
export type TripClassification = 'BUSINESS' | 'PERSONAL' | 'COMMUTE';
export type TripStatus = 'DRAFT' | 'ATTACHED' | 'LOCKED' | 'SETTLED' | 'VOIDED';

export type SubmissionStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_MANAGER_REVIEW'
  | 'MANAGER_APPROVED'
  | 'UNDER_FINANCE_REVIEW'
  | 'FINANCE_APPROVED'
  | 'REJECTED'
  | 'PROCESSING_PAYMENT'
  | 'PAID'
  | 'CANCELLED';

export type BatchStatus = 'DRAFT' | 'EXPORTED' | 'PROCESSING' | 'PAID' | 'FAILED' | 'CANCELLED';
export type FlagSeverity = 'INFO' | 'WARNING' | 'FATAL';
export type PolicyScope = 'ORGANIZATION_WIDE' | 'DEPARTMENT' | 'TEAM' | 'ROLE';

export interface UserSession {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isSuperadmin: boolean;
  mfaEnabled: boolean;
  emailVerified: boolean;
  role: AppRole;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  employeeNumber?: string;
  departmentId?: string;
  departmentName?: string;
  teamId?: string;
  teamName?: string;
  permissions: string[];
}

export interface OrganizationTenant {
  id: string;
  name: string;
  slug: string;
  status: 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
  defaultCurrency: string;
  distanceUnit: DistanceUnit;
  retentionPolicyMonths: number;
  jurisdictionCode: string;
  settings: Record<string, any>;
  createdAt: string;
}

export interface OrgMember {
  id: string;
  organizationId: string;
  userId: string;
  fullName: string;
  email: string;
  employeeNumber: string;
  role: AppRole;
  department: string;
  team: string;
  status: 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  joinedAt: string;
}

export interface DepartmentItem {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  memberCount: number;
  teamsCount: number;
}

export interface TeamItem {
  id: string;
  organizationId: string;
  departmentId: string;
  departmentName: string;
  name: string;
  leadMemberId?: string;
  leadMemberName?: string;
  memberCount: number;
}

export interface VehicleProfile {
  id: string;
  organizationId: string;
  orgMemberId: string;
  driverName?: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  fuelType: FuelType;
  engineDisplacementCc?: number;
  isPrimary: boolean;
  odometerReading: number;
  businessMilesYTD: number;
  personalMilesYTD: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface MileageRateConfig {
  id: string;
  organizationId: string;
  rateCode: string;
  rateType: 'STANDARD_JURISDICTION' | 'CUSTOM_ORGANIZATION' | 'TIERED_ANNUAL' | 'VEHICLE_SPECIFIC';
  vehicleFuelType?: FuelType;
  ratePerUnit: number;
  currency: string;
  distanceUnit: DistanceUnit;
  effectiveStartDate: string;
  effectiveEndDate?: string;
  tierMinDistance?: number;
  tierMaxDistance?: number;
  description: string;
  isActive: boolean;
}

export interface ProjectCostCenter {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  clientName?: string;
  billable: boolean;
  isActive: boolean;
}

export interface JurisdictionProfile {
  id: string;
  jurisdictionCode: string;
  countryCode: string;
  name: string;
  defaultDistanceUnit: DistanceUnit;
  defaultCurrency: string;
  taxYearStartMonth: number;
  description: string;
  isActive: boolean;
}

export interface TripFlagItem {
  id: string;
  ruleKey: string;
  severity: FlagSeverity;
  status: 'DETECTED' | 'ACKNOWLEDGED_BY_USER' | 'REVIEWED_BY_MANAGER' | 'DISMISSED' | 'RESOLVED';
  measuredValue?: number;
  thresholdValue?: number;
  explanation: string;
  detectedAt: string;
}

export interface TripRecord {
  id: string;
  organizationId: string;
  orgMemberId: string;
  driverName: string;
  vehicleProfileId?: string;
  vehicleName?: string;
  projectCostCenterId?: string;
  projectCostCenterCode?: string;
  tripDate: string;
  departureAt?: string;
  arrivalAt?: string;
  originAddress: string;
  destinationAddress: string;
  waypoints?: Array<{ address: string; order: number }>;
  routedDistance?: number;
  manualDistance?: number;
  commuteDeductionDistance: number;
  finalBillableDistance: number;
  distanceUnit: DistanceUnit;
  ratePerUnit: number;
  reimbursementAmount: number;
  businessPurpose: string;
  classification: TripClassification;
  status: TripStatus;
  isRoundTrip: boolean;
  notes?: string;
  flags: TripFlagItem[];
  submittedReportId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionItemRecord {
  id: string;
  organizationId: string;
  submissionId: string;
  tripId: string;
  trip: TripRecord;
  rateCode: string;
  rateValue: number;
  rateCurrency: string;
  rateUnit: DistanceUnit;
  rateEffectiveDate: string;
  rateSource: string;
  billableDistanceSnapshot: number;
  calculatedAmount: number;
  itemStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED';
  reviewNotes?: string;
}

export interface ApprovalEventRecord {
  id: string;
  organizationId: string;
  submissionId: string;
  actorMemberId: string;
  actorName: string;
  actorRole: string;
  action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'RECALL' | 'REQUEST_CHANGES' | 'FORCE_OVERRIDE';
  stage: 'SUBMISSION_STAGE' | 'MANAGER_STAGE' | 'FINANCE_STAGE' | 'SETTLEMENT_STAGE';
  previousStatus: SubmissionStatus;
  newStatus: SubmissionStatus;
  notes?: string;
  createdAt: string;
}

export interface SubmissionRecord {
  id: string;
  organizationId: string;
  reportNumber: string;
  submitterMemberId: string;
  submitterName: string;
  submitterRole: string;
  submitterEmail: string;
  submitterAvatar?: string;
  title: string;
  periodStartDate?: string;
  periodEndDate?: string;
  status: SubmissionStatus;
  totalDistance: number;
  totalReimbursementAmount: number;
  currency: string;
  submittedAt?: string;
  managerApprovedAt?: string;
  financeApprovedAt?: string;
  paidAt?: string;
  notes?: string;
  items: SubmissionItemRecord[];
  approvalHistory: ApprovalEventRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface DisbursementBatchRecord {
  id: string;
  organizationId: string;
  batchNumber: string;
  status: BatchStatus;
  totalAmount: number;
  currency: string;
  itemCount: number;
  paymentMethod: 'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL' | 'WIRE_TRANSFER';
  paymentReference?: string;
  exportFormat?: string;
  exportedAt?: string;
  paidAt?: string;
  createdByMemberId: string;
  creatorName: string;
  submissions: SubmissionRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface PolicyRuleItem {
  id: string;
  policyId: string;
  ruleKey: string;
  ruleValueType: 'BOOLEAN' | 'NUMERIC' | 'STRING' | 'JSON';
  booleanValue?: boolean;
  numericValue?: number;
  stringValue?: string;
  jsonValue?: any;
  severity: FlagSeverity;
  errorMessage: string;
  isEnabled: boolean;
}

export interface PolicyRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  scope: PolicyScope;
  version: number;
  isActive: boolean;
  priority: number;
  rules: PolicyRuleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface MileageTaxRecord {
  id: string;
  organizationId: string;
  orgMemberId: string;
  employeeName: string;
  ssnMasked: string;
  jurisdictionCode: string;
  taxYear: number;
  totalBusinessDistance: number;
  totalReimbursedAmount: number;
  currency: string;
  standardRateApplied: number;
  documentHash: string;
  storageUrl?: string;
  generatedAt: string;
  status: 'VERIFIED' | 'EXPORTED';
}

export interface RetentionPolicyRecord {
  id: string;
  organizationId: string;
  retentionPeriodMonths: number;
  legalHoldActive: boolean;
  legalHoldReason?: string;
  autoPurgeEnabled: boolean;
  updatedAt: string;
}

export interface RetentionExecutionRecord {
  id: string;
  organizationId: string;
  executedAt: string;
  recordsPurgedCount: number;
  executionStatus: string;
  auditLogReference?: string;
}

export interface AuditLogRecord {
  id: string;
  organizationId: string;
  actorUserId?: string;
  actorMemberId?: string;
  actorName: string;
  eventCategory: 'AUTH' | 'MEMBERSHIP' | 'TRIP' | 'SUBMISSION' | 'APPROVAL' | 'FINANCE' | 'POLICY' | 'SECURITY';
  actionName: string;
  targetEntityType: string;
  targetEntityId: string;
  correlationId?: string;
  ipAddress?: string;
  userAgent?: string;
  payloadBefore?: any;
  payloadAfter?: any;
  createdAt: string;
}
