import type { IDatabaseClient } from '../database/DatabaseClient';
import { PostgresUserRepository } from './PostgresUserRepository';
import { PostgresOrganizationRepository } from './PostgresOrganizationRepository';
import { PostgresOrganizationMemberRepository } from './PostgresOrganizationMemberRepository';
import { PostgresDepartmentRepository } from './PostgresDepartmentRepository';
import { PostgresTeamRepository } from './PostgresTeamRepository';
import { PostgresTeamMemberRepository } from './PostgresTeamMemberRepository';
import { PostgresRoleRepository } from './PostgresRoleRepository';
import { PostgresPermissionRepository } from './PostgresPermissionRepository';
import { PostgresMemberRoleRepository } from './PostgresMemberRoleRepository';
import { PostgresVehicleProfileRepository } from './PostgresVehicleProfileRepository';
import { PostgresMileageRateRepository } from './PostgresMileageRateRepository';
import { PostgresProjectCostCenterRepository } from './PostgresProjectCostCenterRepository';
import { PostgresJurisdictionProfileRepository } from './PostgresJurisdictionProfileRepository';
import { PostgresPolicyRepository } from './PostgresPolicyRepository';
import { PostgresPolicyRuleRepository } from './PostgresPolicyRuleRepository';
import { PostgresPolicyAssignmentRepository } from './PostgresPolicyAssignmentRepository';
import { PostgresPolicyEvaluationRepository } from './PostgresPolicyEvaluationRepository';
import { PostgresTripRepository } from './PostgresTripRepository';
import { PostgresTripWaypointRepository } from './PostgresTripWaypointRepository';
import { PostgresTripRouteRepository } from './PostgresTripRouteRepository';
import { PostgresTripFlagRepository } from './PostgresTripFlagRepository';
import { PostgresSubmissionRepository } from './PostgresSubmissionRepository';
import { PostgresSubmissionItemRepository } from './PostgresSubmissionItemRepository';
import { PostgresApprovalEventRepository } from './PostgresApprovalEventRepository';
import { PostgresDisbursementBatchRepository } from './PostgresDisbursementBatchRepository';
import { PostgresMileageTaxRecordRepository } from './PostgresMileageTaxRecordRepository';
import { PostgresRetentionPolicyRepository } from './PostgresRetentionPolicyRepository';
import { PostgresAuditLogRepository } from './PostgresAuditLogRepository';

export interface IRepositoryRegistry {
  users: PostgresUserRepository;
  organizations: PostgresOrganizationRepository;
  organizationMembers: PostgresOrganizationMemberRepository;
  departments: PostgresDepartmentRepository;
  teams: PostgresTeamRepository;
  teamMembers: PostgresTeamMemberRepository;
  roles: PostgresRoleRepository;
  permissions: PostgresPermissionRepository;
  memberRoles: PostgresMemberRoleRepository;
  vehicleProfiles: PostgresVehicleProfileRepository;
  mileageRates: PostgresMileageRateRepository;
  projectCostCenters: PostgresProjectCostCenterRepository;
  jurisdictionProfiles: PostgresJurisdictionProfileRepository;
  policies: PostgresPolicyRepository;
  policyRules: PostgresPolicyRuleRepository;
  policyAssignments: PostgresPolicyAssignmentRepository;
  policyEvaluations: PostgresPolicyEvaluationRepository;
  trips: PostgresTripRepository;
  tripWaypoints: PostgresTripWaypointRepository;
  tripRoutes: PostgresTripRouteRepository;
  tripFlags: PostgresTripFlagRepository;
  submissions: PostgresSubmissionRepository;
  submissionItems: PostgresSubmissionItemRepository;
  approvalEvents: PostgresApprovalEventRepository;
  disbursementBatches: PostgresDisbursementBatchRepository;
  mileageTaxRecords: PostgresMileageTaxRecordRepository;
  retentionPolicies: PostgresRetentionPolicyRepository;
  auditLogs: PostgresAuditLogRepository;
}

export function createRepositoryRegistry(client?: IDatabaseClient): IRepositoryRegistry {
  return {
    users: new PostgresUserRepository(client),
    organizations: new PostgresOrganizationRepository(client),
    organizationMembers: new PostgresOrganizationMemberRepository(client),
    departments: new PostgresDepartmentRepository(client),
    teams: new PostgresTeamRepository(client),
    teamMembers: new PostgresTeamMemberRepository(client),
    roles: new PostgresRoleRepository(client),
    permissions: new PostgresPermissionRepository(client),
    memberRoles: new PostgresMemberRoleRepository(client),
    vehicleProfiles: new PostgresVehicleProfileRepository(client),
    mileageRates: new PostgresMileageRateRepository(client),
    projectCostCenters: new PostgresProjectCostCenterRepository(client),
    jurisdictionProfiles: new PostgresJurisdictionProfileRepository(client),
    policies: new PostgresPolicyRepository(client),
    policyRules: new PostgresPolicyRuleRepository(client),
    policyAssignments: new PostgresPolicyAssignmentRepository(client),
    policyEvaluations: new PostgresPolicyEvaluationRepository(client),
    trips: new PostgresTripRepository(client),
    tripWaypoints: new PostgresTripWaypointRepository(client),
    tripRoutes: new PostgresTripRouteRepository(client),
    tripFlags: new PostgresTripFlagRepository(client),
    submissions: new PostgresSubmissionRepository(client),
    submissionItems: new PostgresSubmissionItemRepository(client),
    approvalEvents: new PostgresApprovalEventRepository(client),
    disbursementBatches: new PostgresDisbursementBatchRepository(client),
    mileageTaxRecords: new PostgresMileageTaxRecordRepository(client),
    retentionPolicies: new PostgresRetentionPolicyRepository(client),
    auditLogs: new PostgresAuditLogRepository(client),
  };
}
