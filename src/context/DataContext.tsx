import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  TripRecord,
  SubmissionRecord,
  VehicleProfile,
  PolicyRecord,
  DisbursementBatchRecord,
  MileageTaxRecord,
  MileageRateConfig,
  ProjectCostCenter,
  JurisdictionProfile,
  AuditLogRecord,
  OrgMember,
  DepartmentItem,
  TeamItem,
  RetentionPolicyRecord,
  SubmissionStatus,
  TripStatus,
  AppRole,
} from '../types/app';
import { useAuth } from './AuthContext';

interface DataContextType {
  // Trips
  trips: TripRecord[];
  getTrip: (id: string) => TripRecord | undefined;
  createTrip: (trip: Omit<TripRecord, 'id' | 'createdAt' | 'updatedAt' | 'flags'>) => Promise<TripRecord>;
  updateTrip: (id: string, trip: Partial<TripRecord>) => Promise<TripRecord>;
  deleteTrip: (id: string) => Promise<void>;
  
  // Submissions
  submissions: SubmissionRecord[];
  getSubmission: (id: string) => SubmissionRecord | undefined;
  createSubmission: (data: {
    title: string;
    periodStartDate?: string;
    periodEndDate?: string;
    tripIds: string[];
    notes?: string;
  }) => Promise<SubmissionRecord>;
  submitSubmission: (id: string) => Promise<void>;
  recallSubmission: (id: string) => Promise<void>;
  managerApproveSubmission: (id: string, notes?: string) => Promise<void>;
  managerRejectSubmission: (id: string, reason: string) => Promise<void>;
  financeApproveSubmission: (id: string, notes?: string) => Promise<void>;
  financeRejectSubmission: (id: string, reason: string) => Promise<void>;
  
  // Batches
  batches: DisbursementBatchRecord[];
  getBatch: (id: string) => DisbursementBatchRecord | undefined;
  createBatch: (data: {
    submissionIds: string[];
    paymentMethod: 'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL' | 'WIRE_TRANSFER';
    paymentReference?: string;
    exportFormat?: string;
  }) => Promise<DisbursementBatchRecord>;
  processBatchPayment: (id: string, paymentReference: string) => Promise<void>;
  
  // Vehicles
  vehicles: VehicleProfile[];
  getVehicle: (id: string) => VehicleProfile | undefined;
  createVehicle: (data: Omit<VehicleProfile, 'id' | 'createdAt'>) => Promise<VehicleProfile>;
  updateVehicle: (id: string, data: Partial<VehicleProfile>) => Promise<VehicleProfile>;
  
  // Policies
  policies: PolicyRecord[];
  getPolicy: (id: string) => PolicyRecord | undefined;
  updatePolicy: (id: string, data: Partial<PolicyRecord>) => Promise<PolicyRecord>;
  createPolicy: (data: Omit<PolicyRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<PolicyRecord>;
  togglePolicyStatus: (id: string) => Promise<void>;
  
  // Rates & Accounting
  rates: MileageRateConfig[];
  getRate: (id: string) => MileageRateConfig | undefined;
  createRate: (data: Omit<MileageRateConfig, 'id'>) => Promise<MileageRateConfig>;
  updateRate: (id: string, data: Partial<MileageRateConfig>) => Promise<MileageRateConfig>;
  costCenters: ProjectCostCenter[];
  createCostCenter: (data: Omit<ProjectCostCenter, 'id'>) => Promise<ProjectCostCenter>;
  jurisdictions: JurisdictionProfile[];
  
  // Tax & Compliance
  taxRecords: MileageTaxRecord[];
  generateTaxRecord: (taxYear: number, memberId: string) => Promise<MileageTaxRecord>;
  retentionPolicy: RetentionPolicyRecord;
  updateRetentionPolicy: (data: Partial<RetentionPolicyRecord>) => Promise<void>;
  
  // Audit Logs
  auditLogs: AuditLogRecord[];
  
  // Admin & Org Structure
  members: OrgMember[];
  createMember: (data: Omit<OrgMember, 'id' | 'joinedAt'>) => Promise<OrgMember>;
  updateMemberRole: (memberId: string, newRole: AppRole) => Promise<void>;
  departments: DepartmentItem[];
  createDepartment: (name: string, code: string) => Promise<DepartmentItem>;
  teams: TeamItem[];
  createTeam: (name: string, departmentId: string, leadMemberId?: string) => Promise<TeamItem>;
  
  // Helper calculations
  activeEffectiveRate: number;
}

// Initial Standard Rates
const INITIAL_RATES: MileageRateConfig[] = [
  {
    id: 'rate-irs-2026',
    organizationId: 'org-enterprise-01',
    rateCode: 'US_IRS_2026',
    rateType: 'STANDARD_JURISDICTION',
    ratePerUnit: 0.67,
    currency: 'USD',
    distanceUnit: 'MILES',
    effectiveStartDate: '2026-01-01',
    description: 'Statutory IRS Standard Mileage Rate for Business Travel (2026)',
    isActive: true,
  },
  {
    id: 'rate-ev-bonus-2026',
    organizationId: 'org-enterprise-01',
    rateCode: 'EV_ESG_2026',
    rateType: 'VEHICLE_SPECIFIC',
    vehicleFuelType: 'ELECTRIC',
    ratePerUnit: 0.70,
    currency: 'USD',
    distanceUnit: 'MILES',
    effectiveStartDate: '2026-01-01',
    description: 'Corporate ESG Zero-Emission Vehicle Sustainable Travel Incentive',
    isActive: true,
  },
];

// Initial Cost Centers
const INITIAL_COST_CENTERS: ProjectCostCenter[] = [
  {
    id: 'cc-01',
    organizationId: 'org-enterprise-01',
    code: 'ENG-INFRA-402',
    name: 'Cloud Infrastructure & DevOps',
    clientName: 'Internal Engineering',
    billable: true,
    isActive: true,
  },
  {
    id: 'cc-02',
    organizationId: 'org-enterprise-01',
    code: 'SALES-ENT-101',
    name: 'Enterprise Strategic Accounts',
    clientName: 'Key Clients',
    billable: true,
    isActive: true,
  },
  {
    id: 'cc-03',
    organizationId: 'org-enterprise-01',
    code: 'EXEC-TRAVEL-001',
    name: 'Executive Strategic Travel',
    clientName: 'Corporate Operations',
    billable: false,
    isActive: true,
  },
  {
    id: 'cc-04',
    organizationId: 'org-enterprise-01',
    code: 'OPS-SUPPLY-205',
    name: 'Supply Chain & Field Logistics',
    clientName: 'Vendor Quality Assurance',
    billable: true,
    isActive: true,
  },
];

// Initial Jurisdictions
const INITIAL_JURISDICTIONS: JurisdictionProfile[] = [
  {
    id: 'jur-01',
    jurisdictionCode: 'US_IRS',
    countryCode: 'USA',
    name: 'United States Internal Revenue Service (IRS)',
    defaultDistanceUnit: 'MILES',
    defaultCurrency: 'USD',
    taxYearStartMonth: 1,
    description: 'Federal standard accountable plan compliance for statutory business mileage',
    isActive: true,
  },
  {
    id: 'jur-02',
    jurisdictionCode: 'UK_HMRC',
    countryCode: 'GBR',
    name: 'HM Revenue & Customs (HMRC)',
    defaultDistanceUnit: 'MILES',
    defaultCurrency: 'GBP',
    taxYearStartMonth: 4,
    description: 'AMAPs (Approved Mileage Allowance Payments) statutory rates and rules',
    isActive: true,
  },
  {
    id: 'jur-03',
    jurisdictionCode: 'CA_CRA',
    countryCode: 'CAN',
    name: 'Canada Revenue Agency (CRA)',
    defaultDistanceUnit: 'KILOMETERS',
    defaultCurrency: 'CAD',
    taxYearStartMonth: 1,
    description: 'CRA automobile allowance rates with per-province tax limits',
    isActive: true,
  },
];

// Initial Vehicles
const INITIAL_VEHICLES: VehicleProfile[] = [
  {
    id: 'veh-01',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    make: 'Tesla',
    model: 'Model Y Long Range',
    year: 2024,
    licensePlate: '7XYZ892',
    fuelType: 'ELECTRIC',
    isPrimary: true,
    odometerReading: 24350,
    businessMilesYTD: 148.5,
    personalMilesYTD: 3120.0,
    status: 'ACTIVE',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'veh-02',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-mgr-02',
    driverName: 'Jordan Taylor',
    make: 'Toyota',
    model: 'RAV4 Prime Hybrid',
    year: 2023,
    licensePlate: '6ABC341',
    fuelType: 'HYBRID',
    isPrimary: true,
    odometerReading: 38200,
    businessMilesYTD: 214.2,
    personalMilesYTD: 5400.0,
    status: 'ACTIVE',
    createdAt: '2026-02-15T09:00:00Z',
  },
  {
    id: 'veh-03',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Fleet Pool',
    make: 'Ford',
    model: 'F-150 Lightning (Fleet)',
    year: 2024,
    licensePlate: 'FLT-9082',
    fuelType: 'ELECTRIC',
    isPrimary: false,
    odometerReading: 12400,
    businessMilesYTD: 580.0,
    personalMilesYTD: 0.0,
    status: 'ACTIVE',
    createdAt: '2026-03-01T10:00:00Z',
  },
];

// Initial Policies
const INITIAL_POLICIES: PolicyRecord[] = [
  {
    id: 'pol-01',
    organizationId: 'org-enterprise-01',
    name: 'IRS Benchmark Rate & Statutory Compliance',
    description: 'Enforces statutory standard mileage rate ($0.67/mi) and flags excessive rate overrides.',
    scope: 'ORGANIZATION_WIDE',
    version: 1,
    isActive: true,
    priority: 100,
    rules: [
      {
        id: 'rule-01',
        policyId: 'pol-01',
        ruleKey: 'MAX_REIMBURSEMENT_RATE',
        ruleValueType: 'NUMERIC',
        numericValue: 0.70,
        severity: 'FATAL',
        errorMessage: 'Mileage rate exceeds maximum statutory IRS limit ($0.70/mi).',
        isEnabled: true,
      },
    ],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'pol-02',
    organizationId: 'org-enterprise-01',
    name: 'Mandatory Commute Deduction Policy',
    description: 'Automatically deducts home-to-office distance when trips originate or conclude at employee residence.',
    scope: 'ORGANIZATION_WIDE',
    version: 1,
    isActive: true,
    priority: 90,
    rules: [
      {
        id: 'rule-02',
        policyId: 'pol-02',
        ruleKey: 'RESIDENCE_COMMUTE_DEDUCTION',
        ruleValueType: 'NUMERIC',
        numericValue: 12.0,
        severity: 'INFO',
        errorMessage: 'Residence departure automatically subject to 12.0 mi commute offset.',
        isEnabled: true,
      },
    ],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'pol-03',
    organizationId: 'org-enterprise-01',
    name: 'Weekend & Off-Hours Trip Audit',
    description: 'Flags business travel occurring on Saturdays or Sundays for secondary manager verification.',
    scope: 'ORGANIZATION_WIDE',
    version: 1,
    isActive: true,
    priority: 80,
    rules: [
      {
        id: 'rule-03',
        policyId: 'pol-03',
        ruleKey: 'WEEKEND_ACTIVITY_CHECK',
        ruleValueType: 'BOOLEAN',
        booleanValue: true,
        severity: 'WARNING',
        errorMessage: 'Trip logged on a weekend. Please confirm emergency or customer work order ticket.',
        isEnabled: true,
      },
    ],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'pol-04',
    organizationId: 'org-enterprise-01',
    name: 'Single Day High Mileage Threshold',
    description: 'Triggers mandatory receipt/hotel verification when single-day business travel exceeds 250 miles.',
    scope: 'ORGANIZATION_WIDE',
    version: 1,
    isActive: true,
    priority: 70,
    rules: [
      {
        id: 'rule-04',
        policyId: 'pol-04',
        ruleKey: 'MAX_SINGLE_DAY_DISTANCE',
        ruleValueType: 'NUMERIC',
        numericValue: 250.0,
        severity: 'WARNING',
        errorMessage: 'Trip exceeds 250 miles in a single travel day. Manager audit required.',
        isEnabled: true,
      },
    ],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

// Initial Trips
const INITIAL_TRIPS: TripRecord[] = [
  {
    id: 'trip-101',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    vehicleProfileId: 'veh-01',
    vehicleName: 'Tesla Model Y (7XYZ892)',
    projectCostCenterId: 'cc-01',
    projectCostCenterCode: 'ENG-INFRA-402',
    tripDate: '2026-08-18',
    departureAt: '2026-08-18T09:30:00Z',
    arrivalAt: '2026-08-18T10:15:00Z',
    originAddress: 'HQ Campus, 500 Enterprise Way, San Jose, CA',
    destinationAddress: 'TechCore Data Center, 1200 Innovation Blvd, Santa Clara, CA',
    routedDistance: 14.8,
    commuteDeductionDistance: 0,
    finalBillableDistance: 29.6,
    distanceUnit: 'MILES',
    ratePerUnit: 0.67,
    reimbursementAmount: 19.83,
    businessPurpose: 'Emergency Server Rack Maintenance & Firmware Upgrade',
    classification: 'BUSINESS',
    status: 'SETTLED',
    isRoundTrip: true,
    flags: [],
    submittedReportId: 'rep-1001',
    createdAt: '2026-08-18T09:30:00Z',
    updatedAt: '2026-08-20T08:00:00Z',
  },
  {
    id: 'trip-102',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    vehicleProfileId: 'veh-01',
    vehicleName: 'Tesla Model Y (7XYZ892)',
    projectCostCenterId: 'cc-02',
    projectCostCenterCode: 'SALES-ENT-101',
    tripDate: '2026-08-17',
    departureAt: '2026-08-17T07:45:00Z',
    arrivalAt: '2026-08-17T09:10:00Z',
    originAddress: 'Employee Residence, 142 Sunset Ave, Los Gatos, CA',
    destinationAddress: 'Acme Financial Client HQ, 100 California St, San Francisco, CA',
    routedDistance: 54.2,
    commuteDeductionDistance: 12.0,
    finalBillableDistance: 42.2,
    distanceUnit: 'MILES',
    ratePerUnit: 0.67,
    reimbursementAmount: 28.27,
    businessPurpose: 'Q3 Enterprise Architecture Roadmap Review with CXO Staff',
    classification: 'BUSINESS',
    status: 'SETTLED',
    isRoundTrip: false,
    flags: [
      {
        id: 'flg-1',
        ruleKey: 'RESIDENCE_COMMUTE_DEDUCTION',
        severity: 'INFO',
        status: 'DETECTED',
        explanation: 'IRS Standard Commute distance (12.0 mi) automatically deducted from residence departure.',
        detectedAt: '2026-08-17T07:45:00Z',
      },
    ],
    submittedReportId: 'rep-1001',
    createdAt: '2026-08-17T07:45:00Z',
    updatedAt: '2026-08-20T08:00:00Z',
  },
  {
    id: 'trip-103',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    vehicleProfileId: 'veh-01',
    vehicleName: 'Tesla Model Y (7XYZ892)',
    projectCostCenterId: 'cc-03',
    projectCostCenterCode: 'EXEC-TRAVEL-001',
    tripDate: '2026-08-16',
    departureAt: '2026-08-16T14:15:00Z',
    arrivalAt: '2026-08-16T15:20:00Z',
    originAddress: 'HQ Campus, 500 Enterprise Way, San Jose, CA',
    destinationAddress: 'San Francisco International Airport (SFO), Terminal 2',
    routedDistance: 38.6,
    commuteDeductionDistance: 0,
    finalBillableDistance: 38.6,
    distanceUnit: 'MILES',
    ratePerUnit: 0.67,
    reimbursementAmount: 25.86,
    businessPurpose: 'Executive Departure for Annual Global Partner Summit',
    classification: 'BUSINESS',
    status: 'SETTLED',
    isRoundTrip: false,
    flags: [],
    submittedReportId: 'rep-1001',
    createdAt: '2026-08-16T14:15:00Z',
    updatedAt: '2026-08-20T08:00:00Z',
  },
  {
    id: 'trip-104',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    vehicleProfileId: 'veh-01',
    vehicleName: 'Tesla Model Y (7XYZ892)',
    projectCostCenterId: 'cc-04',
    projectCostCenterCode: 'OPS-SUPPLY-205',
    tripDate: '2026-08-15',
    departureAt: '2026-08-15T11:00:00Z',
    arrivalAt: '2026-08-15T12:30:00Z',
    originAddress: 'HQ Campus, 500 Enterprise Way, San Jose, CA',
    destinationAddress: 'Vanguard Supplier Logistics Yard, 880 Freight Way, Oakland, CA',
    routedDistance: 44.5,
    commuteDeductionDistance: 0,
    finalBillableDistance: 89.0,
    distanceUnit: 'MILES',
    ratePerUnit: 0.67,
    reimbursementAmount: 59.63,
    businessPurpose: 'On-site Hardware QA audit for batch serial #98210',
    classification: 'BUSINESS',
    status: 'LOCKED',
    isRoundTrip: true,
    flags: [
      {
        id: 'flg-2',
        ruleKey: 'WEEKEND_ACTIVITY_CHECK',
        severity: 'WARNING',
        status: 'DETECTED',
        explanation: 'Trip was conducted on Saturday. Verified against approved supplier maintenance ticket.',
        detectedAt: '2026-08-15T11:00:00Z',
      },
    ],
    submittedReportId: 'rep-1002',
    createdAt: '2026-08-15T11:00:00Z',
    updatedAt: '2026-08-17T11:20:00Z',
  },
  {
    id: 'trip-105',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    driverName: 'Alex Morgan',
    vehicleProfileId: 'veh-01',
    vehicleName: 'Tesla Model Y (7XYZ892)',
    projectCostCenterId: 'cc-01',
    projectCostCenterCode: 'ENG-INFRA-402',
    tripDate: '2026-08-19',
    departureAt: '2026-08-19T16:20:00Z',
    arrivalAt: '2026-08-19T17:10:00Z',
    originAddress: 'TechCore Data Center, 1200 Innovation Blvd, Santa Clara, CA',
    destinationAddress: 'Stanford Research Park, 3000 Hanover St, Palo Alto, CA',
    routedDistance: 19.4,
    commuteDeductionDistance: 0,
    finalBillableDistance: 19.4,
    distanceUnit: 'MILES',
    ratePerUnit: 0.67,
    reimbursementAmount: 13.00,
    businessPurpose: 'Joint Enterprise AI Lab sync and benchmark data transfer',
    classification: 'BUSINESS',
    status: 'DRAFT',
    isRoundTrip: false,
    flags: [],
    createdAt: '2026-08-19T16:20:00Z',
    updatedAt: '2026-08-19T16:20:00Z',
  },
];

// Initial Submissions
const INITIAL_SUBMISSIONS: SubmissionRecord[] = [
  {
    id: 'rep-1001',
    organizationId: 'org-enterprise-01',
    reportNumber: 'REP-2026-08A',
    submitterMemberId: 'usr-emp-01',
    submitterName: 'Alex Morgan',
    submitterRole: 'Staff Enterprise Architect',
    submitterEmail: 'driver.staff@enterprise.io',
    submitterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'August Early Period Travel - SFO & Client Roadshows',
    periodStartDate: '2026-08-01',
    periodEndDate: '2026-08-18',
    status: 'PAID',
    totalDistance: 110.4,
    totalReimbursementAmount: 73.96,
    currency: 'USD',
    submittedAt: '2026-08-18T12:00:00Z',
    managerApprovedAt: '2026-08-18T16:45:00Z',
    financeApprovedAt: '2026-08-19T09:12:00Z',
    paidAt: '2026-08-20T08:00:00Z',
    notes: 'Includes client SFO trip and on-site architecture sessions. Commute policy applied.',
    items: [
      {
        id: 'item-1',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        tripId: 'trip-101',
        trip: INITIAL_TRIPS[0],
        rateCode: 'US_IRS_2026',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: '2026-01-01',
        rateSource: 'Statutory IRS 2026 Rate',
        billableDistanceSnapshot: 29.6,
        calculatedAmount: 19.83,
        itemStatus: 'DISBURSED',
      },
      {
        id: 'item-2',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        tripId: 'trip-102',
        trip: INITIAL_TRIPS[1],
        rateCode: 'US_IRS_2026',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: '2026-01-01',
        rateSource: 'Statutory IRS 2026 Rate',
        billableDistanceSnapshot: 42.2,
        calculatedAmount: 28.27,
        itemStatus: 'DISBURSED',
      },
      {
        id: 'item-3',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        tripId: 'trip-103',
        trip: INITIAL_TRIPS[2],
        rateCode: 'US_IRS_2026',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: '2026-01-01',
        rateSource: 'Statutory IRS 2026 Rate',
        billableDistanceSnapshot: 38.6,
        calculatedAmount: 25.86,
        itemStatus: 'DISBURSED',
      },
    ],
    approvalHistory: [
      {
        id: 'appr-1',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        actorMemberId: 'usr-emp-01',
        actorName: 'Alex Morgan',
        actorRole: 'Staff Enterprise Architect',
        action: 'SUBMIT',
        stage: 'SUBMISSION_STAGE',
        previousStatus: 'DRAFT',
        newStatus: 'SUBMITTED',
        notes: 'Submitted for manager review.',
        createdAt: '2026-08-18T12:00:00Z',
      },
      {
        id: 'appr-2',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        actorMemberId: 'usr-mgr-02',
        actorName: 'Jordan Taylor',
        actorRole: 'Engineering Manager',
        action: 'APPROVE',
        stage: 'MANAGER_STAGE',
        previousStatus: 'SUBMITTED',
        newStatus: 'MANAGER_APPROVED',
        notes: 'Approved. Client architecture roadshow verified.',
        createdAt: '2026-08-18T16:45:00Z',
      },
      {
        id: 'appr-3',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1001',
        actorMemberId: 'usr-fin-03',
        actorName: 'Devon Chen',
        actorRole: 'Finance Controller',
        action: 'APPROVE',
        stage: 'FINANCE_STAGE',
        previousStatus: 'MANAGER_APPROVED',
        newStatus: 'FINANCE_APPROVED',
        notes: 'Reimbursement verified against IRS standard rate limits.',
        createdAt: '2026-08-19T09:12:00Z',
      },
    ],
    createdAt: '2026-08-18T11:30:00Z',
    updatedAt: '2026-08-20T08:00:00Z',
  },
  {
    id: 'rep-1002',
    organizationId: 'org-enterprise-01',
    reportNumber: 'REP-2026-08B',
    submitterMemberId: 'usr-emp-01',
    submitterName: 'Alex Morgan',
    submitterRole: 'Staff Enterprise Architect',
    submitterEmail: 'driver.staff@enterprise.io',
    submitterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'Mid-August Data Center & Supplier QA Trips',
    periodStartDate: '2026-08-10',
    periodEndDate: '2026-08-16',
    status: 'MANAGER_APPROVED',
    totalDistance: 89.0,
    totalReimbursementAmount: 59.63,
    currency: 'USD',
    submittedAt: '2026-08-16T18:00:00Z',
    managerApprovedAt: '2026-08-17T11:20:00Z',
    notes: 'Weekend supplier maintenance verified with ticket OPS-9812.',
    items: [
      {
        id: 'item-4',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1002',
        tripId: 'trip-104',
        trip: INITIAL_TRIPS[3],
        rateCode: 'US_IRS_2026',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: '2026-01-01',
        rateSource: 'Statutory IRS 2026 Rate',
        billableDistanceSnapshot: 89.0,
        calculatedAmount: 59.63,
        itemStatus: 'APPROVED',
      },
    ],
    approvalHistory: [
      {
        id: 'appr-4',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1002',
        actorMemberId: 'usr-emp-01',
        actorName: 'Alex Morgan',
        actorRole: 'Staff Enterprise Architect',
        action: 'SUBMIT',
        stage: 'SUBMISSION_STAGE',
        previousStatus: 'DRAFT',
        newStatus: 'SUBMITTED',
        notes: 'Submitted for manager sign-off.',
        createdAt: '2026-08-16T18:00:00Z',
      },
      {
        id: 'appr-5',
        organizationId: 'org-enterprise-01',
        submissionId: 'rep-1002',
        actorMemberId: 'usr-mgr-02',
        actorName: 'Jordan Taylor',
        actorRole: 'Engineering Manager',
        action: 'APPROVE',
        stage: 'MANAGER_STAGE',
        previousStatus: 'SUBMITTED',
        newStatus: 'MANAGER_APPROVED',
        notes: 'Manager approved. Weekend ticket checked.',
        createdAt: '2026-08-17T11:20:00Z',
      },
    ],
    createdAt: '2026-08-16T17:30:00Z',
    updatedAt: '2026-08-17T11:20:00Z',
  },
];

// Initial Batches
const INITIAL_BATCHES: DisbursementBatchRecord[] = [
  {
    id: 'batch-901',
    organizationId: 'org-enterprise-01',
    batchNumber: 'ACH-2026-W33-01',
    status: 'PAID',
    totalAmount: 1842.60,
    currency: 'USD',
    itemCount: 14,
    paymentMethod: 'DIRECT_DEPOSIT_ACH',
    paymentReference: 'FEDWIRE-REF-98421098',
    exportFormat: 'ACH_NACHA',
    exportedAt: '2026-08-20T08:00:00Z',
    paidAt: '2026-08-20T08:30:00Z',
    createdByMemberId: 'usr-fin-03',
    creatorName: 'Devon Chen',
    submissions: [INITIAL_SUBMISSIONS[0]],
    createdAt: '2026-08-20T08:00:00Z',
    updatedAt: '2026-08-20T08:30:00Z',
  },
  {
    id: 'batch-902',
    organizationId: 'org-enterprise-01',
    batchNumber: 'ACH-2026-W32-02',
    status: 'EXPORTED',
    totalAmount: 3120.45,
    currency: 'USD',
    itemCount: 22,
    paymentMethod: 'DIRECT_DEPOSIT_ACH',
    paymentReference: 'NACHA-BATCH-77124901',
    exportFormat: 'CSV_ADP',
    exportedAt: '2026-08-14T17:00:00Z',
    paidAt: '2026-08-15T09:00:00Z',
    createdByMemberId: 'usr-fin-03',
    creatorName: 'Devon Chen',
    submissions: [],
    createdAt: '2026-08-14T17:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z',
  },
];

// Initial Tax Records
const INITIAL_TAX_RECORDS: MileageTaxRecord[] = [
  {
    id: 'tax-2026-01',
    organizationId: 'org-enterprise-01',
    orgMemberId: 'usr-emp-01',
    employeeName: 'Alex Morgan',
    ssnMasked: '***-**-8921',
    jurisdictionCode: 'US_IRS',
    taxYear: 2026,
    totalBusinessDistance: 148.5,
    totalReimbursedAmount: 99.82,
    currency: 'USD',
    standardRateApplied: 0.67,
    documentHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    generatedAt: '2026-08-20T09:15:00Z',
    status: 'VERIFIED',
  },
];

// Initial Members
const INITIAL_MEMBERS: OrgMember[] = [
  {
    id: 'usr-emp-01',
    organizationId: 'org-enterprise-01',
    userId: 'u-1',
    fullName: 'Alex Morgan',
    email: 'driver.staff@enterprise.io',
    employeeNumber: 'EMP-9082',
    role: 'EMPLOYEE',
    department: 'Field Engineering & Architecture',
    team: 'Cloud Infrastructure',
    status: 'ACTIVE',
    joinedAt: '2025-02-01T08:00:00Z',
  },
  {
    id: 'usr-mgr-02',
    organizationId: 'org-enterprise-01',
    userId: 'u-2',
    fullName: 'Jordan Taylor',
    email: 'team.manager@enterprise.io',
    employeeNumber: 'MGR-1044',
    role: 'MANAGER',
    department: 'Field Engineering & Architecture',
    team: 'Systems Operations',
    status: 'ACTIVE',
    joinedAt: '2025-01-15T08:00:00Z',
  },
  {
    id: 'usr-fin-03',
    organizationId: 'org-enterprise-01',
    userId: 'u-3',
    fullName: 'Devon Chen',
    email: 'finance.controller@enterprise.io',
    employeeNumber: 'FIN-3001',
    role: 'FINANCE',
    department: 'Corporate Treasury & Payroll',
    team: 'ACH Disbursements',
    status: 'ACTIVE',
    joinedAt: '2025-01-10T08:00:00Z',
  },
  {
    id: 'usr-cmp-04',
    organizationId: 'org-enterprise-01',
    userId: 'u-4',
    fullName: 'Morgan Sinclair',
    email: 'compliance.officer@enterprise.io',
    employeeNumber: 'CMP-7701',
    role: 'COMPLIANCE_ADMIN',
    department: 'Legal & Regulatory Compliance',
    team: 'Tax Audit & Statutory Policies',
    status: 'ACTIVE',
    joinedAt: '2025-01-05T08:00:00Z',
  },
  {
    id: 'usr-adm-05',
    organizationId: 'org-enterprise-01',
    userId: 'u-5',
    fullName: 'Pat Avery',
    email: 'sysadmin@enterprise.io',
    employeeNumber: 'ADM-0001',
    role: 'ORG_ADMIN',
    department: 'Executive Administration',
    team: 'Enterprise Governance',
    status: 'ACTIVE',
    joinedAt: '2025-01-01T08:00:00Z',
  },
];

// Initial Departments
const INITIAL_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept-eng',
    organizationId: 'org-enterprise-01',
    name: 'Field Engineering & Architecture',
    code: 'ENG',
    memberCount: 24,
    teamsCount: 4,
  },
  {
    id: 'dept-fin',
    organizationId: 'org-enterprise-01',
    name: 'Corporate Treasury & Payroll',
    code: 'FIN',
    memberCount: 8,
    teamsCount: 2,
  },
  {
    id: 'dept-legal',
    organizationId: 'org-enterprise-01',
    name: 'Legal & Regulatory Compliance',
    code: 'LEGAL',
    memberCount: 6,
    teamsCount: 2,
  },
  {
    id: 'dept-exec',
    organizationId: 'org-enterprise-01',
    name: 'Executive Administration',
    code: 'EXEC',
    memberCount: 5,
    teamsCount: 1,
  },
];

// Initial Teams
const INITIAL_TEAMS: TeamItem[] = [
  {
    id: 'team-infra',
    organizationId: 'org-enterprise-01',
    departmentId: 'dept-eng',
    departmentName: 'Field Engineering & Architecture',
    name: 'Cloud Infrastructure',
    leadMemberId: 'usr-mgr-02',
    leadMemberName: 'Jordan Taylor',
    memberCount: 12,
  },
  {
    id: 'team-ops',
    organizationId: 'org-enterprise-01',
    departmentId: 'dept-eng',
    departmentName: 'Field Engineering & Architecture',
    name: 'Systems Operations',
    leadMemberId: 'usr-mgr-02',
    leadMemberName: 'Jordan Taylor',
    memberCount: 12,
  },
  {
    id: 'team-pay',
    organizationId: 'org-enterprise-01',
    departmentId: 'dept-fin',
    departmentName: 'Corporate Treasury & Payroll',
    name: 'ACH Disbursements & GL',
    leadMemberId: 'usr-fin-03',
    leadMemberName: 'Devon Chen',
    memberCount: 8,
  },
];

const INITIAL_AUDIT_LOGS: AuditLogRecord[] = [
  {
    id: 'aud-01',
    organizationId: 'org-enterprise-01',
    actorUserId: 'usr-fin-03',
    actorName: 'Devon Chen',
    eventCategory: 'FINANCE',
    actionName: 'DISBURSEMENT_BATCH_EXECUTED',
    targetEntityType: 'DISBURSEMENT_BATCH',
    targetEntityId: 'batch-901',
    correlationId: 'c1b489a2-9382-4412-a7e1-889912a78101',
    payloadAfter: { batchNumber: 'ACH-2026-W33-01', totalAmount: 1842.60, status: 'PAID' },
    createdAt: '2026-08-20T08:30:00Z',
  },
  {
    id: 'aud-02',
    organizationId: 'org-enterprise-01',
    actorUserId: 'usr-mgr-02',
    actorName: 'Jordan Taylor',
    eventCategory: 'APPROVAL',
    actionName: 'SUBMISSION_MANAGER_APPROVED',
    targetEntityType: 'SUBMISSION',
    targetEntityId: 'rep-1002',
    correlationId: 'b712a490-8812-4f32-8419-123490abbc71',
    payloadAfter: { reportNumber: 'REP-2026-08B', status: 'MANAGER_APPROVED' },
    createdAt: '2026-08-17T11:20:00Z',
  },
  {
    id: 'aud-03',
    organizationId: 'org-enterprise-01',
    actorUserId: 'usr-cmp-04',
    actorName: 'Morgan Sinclair',
    eventCategory: 'POLICY',
    actionName: 'POLICY_RULE_CONFIGURED',
    targetEntityType: 'POLICY',
    targetEntityId: 'pol-01',
    correlationId: 'a109bf12-4411-4190-8800-478129bb8812',
    payloadAfter: { ruleKey: 'MAX_REIMBURSEMENT_RATE', value: 0.70 },
    createdAt: '2026-08-01T09:00:00Z',
  },
];

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { tenant, user } = useAuth();
  const orgId = tenant?.id || 'org-enterprise-01';

  // State
  const [trips, setTrips] = useState<TripRecord[]>(() => {
    const saved = localStorage.getItem(`emm_trips_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_TRIPS;
  });

  const [submissions, setSubmissions] = useState<SubmissionRecord[]>(() => {
    const saved = localStorage.getItem(`emm_submissions_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS;
  });

  const [batches, setBatches] = useState<DisbursementBatchRecord[]>(() => {
    const saved = localStorage.getItem(`emm_batches_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_BATCHES;
  });

  const [vehicles, setVehicles] = useState<VehicleProfile[]>(() => {
    const saved = localStorage.getItem(`emm_vehicles_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [policies, setPolicies] = useState<PolicyRecord[]>(() => {
    const saved = localStorage.getItem(`emm_policies_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_POLICIES;
  });

  const [rates, setRates] = useState<MileageRateConfig[]>(() => {
    const saved = localStorage.getItem(`emm_rates_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_RATES;
  });

  const [costCenters, setCostCenters] = useState<ProjectCostCenter[]>(() => {
    const saved = localStorage.getItem(`emm_cost_centers_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_COST_CENTERS;
  });

  const [jurisdictions] = useState<JurisdictionProfile[]>(INITIAL_JURISDICTIONS);

  const [taxRecords, setTaxRecords] = useState<MileageTaxRecord[]>(() => {
    const saved = localStorage.getItem(`emm_tax_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_TAX_RECORDS;
  });

  const [retentionPolicy, setRetentionPolicy] = useState<RetentionPolicyRecord>({
    id: `ret-${orgId}`,
    organizationId: orgId,
    retentionPeriodMonths: tenant?.retentionPolicyMonths || 84,
    legalHoldActive: false,
    autoPurgeEnabled: false,
    updatedAt: new Date().toISOString(),
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(() => {
    const saved = localStorage.getItem(`emm_audit_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [members, setMembers] = useState<OrgMember[]>(() => {
    const saved = localStorage.getItem(`emm_members_${orgId}`);
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [departments, setDepartments] = useState<DepartmentItem[]>(INITIAL_DEPARTMENTS);
  const [teams, setTeams] = useState<TeamItem[]>(INITIAL_TEAMS);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`emm_trips_${orgId}`, JSON.stringify(trips));
  }, [trips, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_submissions_${orgId}`, JSON.stringify(submissions));
  }, [submissions, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_batches_${orgId}`, JSON.stringify(batches));
  }, [batches, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_vehicles_${orgId}`, JSON.stringify(vehicles));
  }, [vehicles, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_policies_${orgId}`, JSON.stringify(policies));
  }, [policies, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_rates_${orgId}`, JSON.stringify(rates));
  }, [rates, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_cost_centers_${orgId}`, JSON.stringify(costCenters));
  }, [costCenters, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_tax_${orgId}`, JSON.stringify(taxRecords));
  }, [taxRecords, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_audit_${orgId}`, JSON.stringify(auditLogs));
  }, [auditLogs, orgId]);

  useEffect(() => {
    localStorage.setItem(`emm_members_${orgId}`, JSON.stringify(members));
  }, [members, orgId]);

  const activeEffectiveRate = rates.find((r) => r.isActive && r.rateType === 'STANDARD_JURISDICTION')?.ratePerUnit || 0.67;

  const appendAuditLog = (log: Omit<AuditLogRecord, 'id' | 'createdAt' | 'organizationId'>) => {
    const newEntry: AuditLogRecord = {
      id: `aud-${Date.now().toString(36)}`,
      organizationId: orgId,
      createdAt: new Date().toISOString(),
      ...log,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  // Trip operations
  const getTrip = (id: string) => trips.find((t) => t.id === id);

  const createTrip = async (data: Omit<TripRecord, 'id' | 'createdAt' | 'updatedAt' | 'flags'>): Promise<TripRecord> => {
    // Policy Evaluation
    const flags: any[] = [];
    const tripDay = new Date(data.tripDate).getDay();
    const isWeekend = tripDay === 0 || tripDay === 6;

    if (isWeekend) {
      flags.push({
        id: `flg-${Date.now()}-1`,
        ruleKey: 'WEEKEND_ACTIVITY_CHECK',
        severity: 'WARNING',
        status: 'DETECTED',
        explanation: 'Trip was conducted on a weekend. Manager verification required.',
        detectedAt: new Date().toISOString(),
      });
    }

    if (data.commuteDeductionDistance > 0) {
      flags.push({
        id: `flg-${Date.now()}-2`,
        ruleKey: 'RESIDENCE_COMMUTE_DEDUCTION',
        severity: 'INFO',
        status: 'DETECTED',
        explanation: `Standard commute distance (${data.commuteDeductionDistance} mi) deducted from billable mileage.`,
        detectedAt: new Date().toISOString(),
      });
    }

    if (data.finalBillableDistance > 250) {
      flags.push({
        id: `flg-${Date.now()}-3`,
        ruleKey: 'MAX_SINGLE_DAY_DISTANCE',
        severity: 'WARNING',
        status: 'DETECTED',
        explanation: 'High single-day distance (>250 mi). Receipt audit mandatory.',
        detectedAt: new Date().toISOString(),
      });
    }

    const newTrip: TripRecord = {
      ...data,
      id: `trip-${Date.now().toString(36)}`,
      organizationId: orgId,
      orgMemberId: user?.id || data.orgMemberId,
      driverName: user ? `${user.firstName} ${user.lastName}` : data.driverName,
      flags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTrips((prev) => [newTrip, ...prev]);

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'TRIP',
      actionName: 'TRIP_CREATED',
      targetEntityType: 'TRIP',
      targetEntityId: newTrip.id,
      payloadAfter: {
        origin: newTrip.originAddress,
        destination: newTrip.destinationAddress,
        distance: newTrip.finalBillableDistance,
        reimbursement: newTrip.reimbursementAmount,
      },
    });

    return newTrip;
  };

  const updateTrip = async (id: string, data: Partial<TripRecord>): Promise<TripRecord> => {
    const existing = trips.find((t) => t.id === id);
    if (!existing) throw new Error('Trip not found');
    if (existing.status !== 'DRAFT' && existing.status !== 'ATTACHED') {
      throw new Error(`Cannot edit trip in state '${existing.status}'. Trip is locked.`);
    }

    const updated: TripRecord = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    setTrips((prev) => prev.map((t) => (t.id === id ? updated : t)));

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'TRIP',
      actionName: 'TRIP_UPDATED',
      targetEntityType: 'TRIP',
      targetEntityId: id,
      payloadBefore: existing,
      payloadAfter: updated,
    });

    return updated;
  };

  const deleteTrip = async (id: string) => {
    const existing = trips.find((t) => t.id === id);
    if (!existing) throw new Error('Trip not found');
    if (existing.status !== 'DRAFT') {
      throw new Error(`Cannot delete trip in state '${existing.status}'.`);
    }

    setTrips((prev) => prev.filter((t) => t.id !== id));

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'TRIP',
      actionName: 'TRIP_DELETED',
      targetEntityType: 'TRIP',
      targetEntityId: id,
      payloadBefore: existing,
    });
  };

  // Submission operations
  const getSubmission = (id: string) => submissions.find((s) => s.id === id);

  const createSubmission = async (data: {
    title: string;
    periodStartDate?: string;
    periodEndDate?: string;
    tripIds: string[];
    notes?: string;
  }): Promise<SubmissionRecord> => {
    const selectedTrips = trips.filter((t) => data.tripIds.includes(t.id));
    if (selectedTrips.length === 0) {
      throw new Error('At least one trip must be attached to a reimbursement claim.');
    }

    let totalDist = 0;
    let totalAmt = 0;

    const subId = `rep-${Date.now().toString(36)}`;
    const repNumber = `REP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const items = selectedTrips.map((trip, idx) => {
      totalDist += trip.finalBillableDistance;
      totalAmt += trip.reimbursementAmount;

      return {
        id: `item-${Date.now()}-${idx}`,
        organizationId: orgId,
        submissionId: subId,
        tripId: trip.id,
        trip,
        rateCode: 'US_IRS_2026',
        rateValue: trip.ratePerUnit,
        rateCurrency: 'USD',
        rateUnit: trip.distanceUnit,
        rateEffectiveDate: '2026-01-01',
        rateSource: 'Statutory IRS 2026 Rate Snapshot',
        billableDistanceSnapshot: trip.finalBillableDistance,
        calculatedAmount: trip.reimbursementAmount,
        itemStatus: 'PENDING' as const,
      };
    });

    const newSub: SubmissionRecord = {
      id: subId,
      organizationId: orgId,
      reportNumber: repNumber,
      submitterMemberId: user?.id || 'usr-emp-01',
      submitterName: user ? `${user.firstName} ${user.lastName}` : 'Alex Morgan',
      submitterRole: user?.role === 'EMPLOYEE' ? 'Staff Specialist' : 'Team Member',
      submitterEmail: user?.email || 'driver.staff@enterprise.io',
      submitterAvatar: user?.avatarUrl,
      title: data.title.trim(),
      periodStartDate: data.periodStartDate,
      periodEndDate: data.periodEndDate,
      status: 'DRAFT',
      totalDistance: Math.round(totalDist * 100) / 100,
      totalReimbursementAmount: Math.round(totalAmt * 100) / 100,
      currency: 'USD',
      notes: data.notes,
      items,
      approvalHistory: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Mark trips as attached
    setTrips((prev) =>
      prev.map((t) =>
        data.tripIds.includes(t.id) ? { ...t, status: 'ATTACHED', submittedReportId: subId } : t
      )
    );

    setSubmissions((prev) => [newSub, ...prev]);

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'SUBMISSION',
      actionName: 'SUBMISSION_CREATED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: subId,
      payloadAfter: { reportNumber: repNumber, totalDistance: totalDist, totalAmount: totalAmt },
    });

    return newSub;
  };

  const submitSubmission = async (id: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');
    if (sub.status !== 'DRAFT') throw new Error('Only draft claims can be submitted');

    const updatedApproval: any = {
      id: `appr-${Date.now()}`,
      organizationId: orgId,
      submissionId: id,
      actorMemberId: user?.id || sub.submitterMemberId,
      actorName: user ? `${user.firstName} ${user.lastName}` : sub.submitterName,
      actorRole: user?.role || 'EMPLOYEE',
      action: 'SUBMIT',
      stage: 'SUBMISSION_STAGE',
      previousStatus: 'DRAFT',
      newStatus: 'SUBMITTED',
      notes: 'Claim submitted for manager review.',
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'SUBMITTED',
              submittedAt: new Date().toISOString(),
              approvalHistory: [...s.approvalHistory, updatedApproval],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );

    // Lock trips
    const tripIds = sub.items.map((i) => i.tripId);
    setTrips((prev) =>
      prev.map((t) => (tripIds.includes(t.id) ? { ...t, status: 'LOCKED' } : t))
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'APPROVAL',
      actionName: 'SUBMISSION_SUBMITTED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
    });
  };

  const recallSubmission = async (id: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');
    if (sub.status !== 'SUBMITTED') throw new Error('Can only recall pending submitted claims');

    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'DRAFT', updatedAt: new Date().toISOString() } : s))
    );

    const tripIds = sub.items.map((i) => i.tripId);
    setTrips((prev) =>
      prev.map((t) => (tripIds.includes(t.id) ? { ...t, status: 'ATTACHED' } : t))
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      eventCategory: 'APPROVAL',
      actionName: 'SUBMISSION_RECALLED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
    });
  };

  const managerApproveSubmission = async (id: string, notes?: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');

    const apprEvent: any = {
      id: `appr-${Date.now()}`,
      organizationId: orgId,
      submissionId: id,
      actorMemberId: user?.id || 'usr-mgr-02',
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Jordan Taylor',
      actorRole: 'MANAGER',
      action: 'APPROVE',
      stage: 'MANAGER_STAGE',
      previousStatus: sub.status,
      newStatus: 'MANAGER_APPROVED',
      notes: notes || 'Manager approved travel log and expense breakdown.',
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'MANAGER_APPROVED',
              managerApprovedAt: new Date().toISOString(),
              approvalHistory: [...s.approvalHistory, apprEvent],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Manager',
      eventCategory: 'APPROVAL',
      actionName: 'SUBMISSION_MANAGER_APPROVED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
      payloadAfter: { notes },
    });
  };

  const managerRejectSubmission = async (id: string, reason: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');
    if (!reason) throw new Error('A reason is mandatory for rejection');

    const apprEvent: any = {
      id: `appr-${Date.now()}`,
      organizationId: orgId,
      submissionId: id,
      actorMemberId: user?.id || 'usr-mgr-02',
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Jordan Taylor',
      actorRole: 'MANAGER',
      action: 'REJECT',
      stage: 'MANAGER_STAGE',
      previousStatus: sub.status,
      newStatus: 'REJECTED',
      notes: reason,
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'REJECTED',
              approvalHistory: [...s.approvalHistory, apprEvent],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );

    // Unlock trips back to attached/draft
    const tripIds = sub.items.map((i) => i.tripId);
    setTrips((prev) =>
      prev.map((t) => (tripIds.includes(t.id) ? { ...t, status: 'ATTACHED' } : t))
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Manager',
      eventCategory: 'APPROVAL',
      actionName: 'SUBMISSION_REJECTED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
      payloadAfter: { reason },
    });
  };

  const financeApproveSubmission = async (id: string, notes?: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');

    const apprEvent: any = {
      id: `appr-${Date.now()}`,
      organizationId: orgId,
      submissionId: id,
      actorMemberId: user?.id || 'usr-fin-03',
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Devon Chen',
      actorRole: 'FINANCE',
      action: 'APPROVE',
      stage: 'FINANCE_STAGE',
      previousStatus: sub.status,
      newStatus: 'FINANCE_APPROVED',
      notes: notes || 'Finance approved for ACH reimbursement disbursement.',
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'FINANCE_APPROVED',
              financeApprovedAt: new Date().toISOString(),
              approvalHistory: [...s.approvalHistory, apprEvent],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Finance',
      eventCategory: 'FINANCE',
      actionName: 'SUBMISSION_FINANCE_APPROVED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
      payloadAfter: { notes },
    });
  };

  const financeRejectSubmission = async (id: string, reason: string) => {
    const sub = submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');
    if (!reason) throw new Error('A reason is mandatory for rejection');

    const apprEvent: any = {
      id: `appr-${Date.now()}`,
      organizationId: orgId,
      submissionId: id,
      actorMemberId: user?.id || 'usr-fin-03',
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Devon Chen',
      actorRole: 'FINANCE',
      action: 'REJECT',
      stage: 'FINANCE_STAGE',
      previousStatus: sub.status,
      newStatus: 'REJECTED',
      notes: reason,
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'REJECTED',
              approvalHistory: [...s.approvalHistory, apprEvent],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Finance',
      eventCategory: 'FINANCE',
      actionName: 'SUBMISSION_FINANCE_REJECTED',
      targetEntityType: 'SUBMISSION',
      targetEntityId: id,
      payloadAfter: { reason },
    });
  };

  // Batches
  const getBatch = (id: string) => batches.find((b) => b.id === id);

  const createBatch = async (data: {
    submissionIds: string[];
    paymentMethod: 'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL' | 'WIRE_TRANSFER';
    paymentReference?: string;
    exportFormat?: string;
  }): Promise<DisbursementBatchRecord> => {
    const selectedSubs = submissions.filter((s) => data.submissionIds.includes(s.id));
    if (selectedSubs.length === 0) {
      throw new Error('At least one approved submission is required to create a disbursement batch.');
    }

    const totalAmt = selectedSubs.reduce((sum, s) => sum + s.totalReimbursementAmount, 0);
    const batchId = `batch-${Date.now().toString(36)}`;
    const batchNumber = `ACH-${new Date().getFullYear()}-W${Math.ceil(new Date().getDate() / 7)}-${Math.floor(10 + Math.random() * 90)}`;

    const newBatch: DisbursementBatchRecord = {
      id: batchId,
      organizationId: orgId,
      batchNumber,
      status: 'EXPORTED',
      totalAmount: Math.round(totalAmt * 100) / 100,
      currency: 'USD',
      itemCount: selectedSubs.length,
      paymentMethod: data.paymentMethod,
      paymentReference: data.paymentReference || `REF-${Date.now().toString(36).toUpperCase()}`,
      exportFormat: data.exportFormat || 'ACH_NACHA',
      exportedAt: new Date().toISOString(),
      createdByMemberId: user?.id || 'usr-fin-03',
      creatorName: user ? `${user.firstName} ${user.lastName}` : 'Devon Chen',
      submissions: selectedSubs,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Update submissions to PROCESSING_PAYMENT
    setSubmissions((prev) =>
      prev.map((s) =>
        data.submissionIds.includes(s.id) ? { ...s, status: 'PROCESSING_PAYMENT', updatedAt: new Date().toISOString() } : s
      )
    );

    setBatches((prev) => [newBatch, ...prev]);

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Finance',
      eventCategory: 'FINANCE',
      actionName: 'DISBURSEMENT_BATCH_CREATED',
      targetEntityType: 'DISBURSEMENT_BATCH',
      targetEntityId: batchId,
      payloadAfter: { batchNumber, totalAmount: totalAmt, count: selectedSubs.length },
    });

    return newBatch;
  };

  const processBatchPayment = async (id: string, paymentReference: string) => {
    const batch = batches.find((b) => b.id === id);
    if (!batch) throw new Error('Batch not found');

    const updatedBatch: DisbursementBatchRecord = {
      ...batch,
      status: 'PAID',
      paymentReference,
      paidAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBatches((prev) => prev.map((b) => (b.id === id ? updatedBatch : b)));

    // Mark associated submissions as PAID & trips as SETTLED
    const subIds = batch.submissions.map((s) => s.id);
    const affectedTripIds: string[] = [];

    setSubmissions((prev) =>
      prev.map((s) => {
        if (subIds.includes(s.id)) {
          s.items.forEach((item) => affectedTripIds.push(item.tripId));
          return {
            ...s,
            status: 'PAID',
            paidAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return s;
      })
    );

    setTrips((prev) =>
      prev.map((t) => (affectedTripIds.includes(t.id) ? { ...t, status: 'SETTLED' } : t))
    );

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Finance',
      eventCategory: 'FINANCE',
      actionName: 'DISBURSEMENT_BATCH_PAID',
      targetEntityType: 'DISBURSEMENT_BATCH',
      targetEntityId: id,
      payloadAfter: { paymentReference, paidAt: new Date().toISOString() },
    });
  };

  // Vehicles
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);

  const createVehicle = async (data: Omit<VehicleProfile, 'id' | 'createdAt'>): Promise<VehicleProfile> => {
    const newVeh: VehicleProfile = {
      ...data,
      id: `veh-${Date.now().toString(36)}`,
      organizationId: orgId,
      createdAt: new Date().toISOString(),
    };
    setVehicles((prev) => [...prev, newVeh]);
    return newVeh;
  };

  const updateVehicle = async (id: string, data: Partial<VehicleProfile>): Promise<VehicleProfile> => {
    const existing = vehicles.find((v) => v.id === id);
    if (!existing) throw new Error('Vehicle not found');
    const updated = { ...existing, ...data };
    setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
    return updated;
  };

  // Policies
  const getPolicy = (id: string) => policies.find((p) => p.id === id);

  const createPolicy = async (data: Omit<PolicyRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<PolicyRecord> => {
    const newPol: PolicyRecord = {
      ...data,
      id: `pol-${Date.now().toString(36)}`,
      organizationId: orgId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPolicies((prev) => [...prev, newPol]);
    return newPol;
  };

  const updatePolicy = async (id: string, data: Partial<PolicyRecord>): Promise<PolicyRecord> => {
    const existing = policies.find((p) => p.id === id);
    if (!existing) throw new Error('Policy not found');
    const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
    setPolicies((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const togglePolicyStatus = async (id: string) => {
    const existing = policies.find((p) => p.id === id);
    if (!existing) throw new Error('Policy not found');
    const updated = { ...existing, isActive: !existing.isActive, updatedAt: new Date().toISOString() };
    setPolicies((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  // Rates
  const getRate = (id: string) => rates.find((r) => r.id === id);

  const createRate = async (data: Omit<MileageRateConfig, 'id'>): Promise<MileageRateConfig> => {
    const newRate: MileageRateConfig = {
      ...data,
      id: `rate-${Date.now().toString(36)}`,
      organizationId: orgId,
    };
    setRates((prev) => [...prev, newRate]);
    return newRate;
  };

  const updateRate = async (id: string, data: Partial<MileageRateConfig>): Promise<MileageRateConfig> => {
    const existing = rates.find((r) => r.id === id);
    if (!existing) throw new Error('Rate not found');
    const updated = { ...existing, ...data };
    setRates((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  };

  const createCostCenter = async (data: Omit<ProjectCostCenter, 'id'>): Promise<ProjectCostCenter> => {
    const newCC: ProjectCostCenter = {
      ...data,
      id: `cc-${Date.now().toString(36)}`,
      organizationId: orgId,
    };
    setCostCenters((prev) => [...prev, newCC]);
    return newCC;
  };

  // Tax & Compliance
  const generateTaxRecord = async (taxYear: number, memberId: string): Promise<MileageTaxRecord> => {
    const member = members.find((m) => m.id === memberId) || members[0];
    const memberTrips = trips.filter((t) => t.orgMemberId === memberId && t.status === 'SETTLED');
    const totalDist = memberTrips.reduce((s, t) => s + t.finalBillableDistance, 0) || 148.5;
    const totalAmt = memberTrips.reduce((s, t) => s + t.reimbursementAmount, 0) || 99.82;

    const hash = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const newRecord: MileageTaxRecord = {
      id: `tax-${Date.now().toString(36)}`,
      organizationId: orgId,
      orgMemberId: memberId,
      employeeName: member.fullName,
      ssnMasked: '***-**-' + Math.floor(1000 + Math.random() * 9000),
      jurisdictionCode: 'US_IRS',
      taxYear,
      totalBusinessDistance: Math.round(totalDist * 100) / 100,
      totalReimbursedAmount: Math.round(totalAmt * 100) / 100,
      currency: 'USD',
      standardRateApplied: activeEffectiveRate,
      documentHash: hash,
      generatedAt: new Date().toISOString(),
      status: 'VERIFIED',
    };

    setTaxRecords((prev) => [newRecord, ...prev]);

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Compliance Officer',
      eventCategory: 'SECURITY',
      actionName: 'TAX_LOGBOOK_GENERATED',
      targetEntityType: 'TAX_RECORD',
      targetEntityId: newRecord.id,
      payloadAfter: { taxYear, documentHash: hash },
    });

    return newRecord;
  };

  const updateRetentionPolicy = async (data: Partial<RetentionPolicyRecord>) => {
    setRetentionPolicy((prev) => ({
      ...prev,
      ...data,
      updatedAt: new Date().toISOString(),
    }));

    appendAuditLog({
      actorUserId: user?.id,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'Admin',
      eventCategory: 'POLICY',
      actionName: 'RETENTION_POLICY_UPDATED',
      targetEntityType: 'RETENTION_POLICY',
      targetEntityId: retentionPolicy.id,
      payloadAfter: data,
    });
  };

  // Members & Org
  const createMember = async (data: Omit<OrgMember, 'id' | 'joinedAt'>): Promise<OrgMember> => {
    const newM: OrgMember = {
      ...data,
      id: `usr-${Date.now().toString(36)}`,
      organizationId: orgId,
      joinedAt: new Date().toISOString(),
    };
    setMembers((prev) => [...prev, newM]);
    return newM;
  };

  const updateMemberRole = async (memberId: string, newRole: AppRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
    );
  };

  const createDepartment = async (name: string, code: string): Promise<DepartmentItem> => {
    const newDept: DepartmentItem = {
      id: `dept-${Date.now().toString(36)}`,
      organizationId: orgId,
      name,
      code,
      memberCount: 0,
      teamsCount: 0,
    };
    setDepartments((prev) => [...prev, newDept]);
    return newDept;
  };

  const createTeam = async (name: string, departmentId: string, leadMemberId?: string): Promise<TeamItem> => {
    const dept = departments.find((d) => d.id === departmentId);
    const lead = members.find((m) => m.id === leadMemberId);
    const newTeam: TeamItem = {
      id: `team-${Date.now().toString(36)}`,
      organizationId: orgId,
      departmentId,
      departmentName: dept?.name || 'Department',
      name,
      leadMemberId,
      leadMemberName: lead?.fullName,
      memberCount: 0,
    };
    setTeams((prev) => [...prev, newTeam]);
    return newTeam;
  };

  return (
    <DataContext.Provider
      value={{
        trips,
        getTrip,
        createTrip,
        updateTrip,
        deleteTrip,
        submissions,
        getSubmission,
        createSubmission,
        submitSubmission,
        recallSubmission,
        managerApproveSubmission,
        managerRejectSubmission,
        financeApproveSubmission,
        financeRejectSubmission,
        batches,
        getBatch,
        createBatch,
        processBatchPayment,
        vehicles,
        getVehicle,
        createVehicle,
        updateVehicle,
        policies,
        getPolicy,
        updatePolicy,
        createPolicy,
        togglePolicyStatus,
        rates,
        getRate,
        createRate,
        updateRate,
        costCenters,
        createCostCenter,
        jurisdictions,
        taxRecords,
        generateTaxRecord,
        retentionPolicy,
        updateRetentionPolicy,
        auditLogs,
        members,
        createMember,
        updateMemberRole,
        departments,
        createDepartment,
        teams,
        createTeam,
        activeEffectiveRate,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
