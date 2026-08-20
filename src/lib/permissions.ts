import { AppRole, UserSession } from '../types/app';

export const PERMISSIONS = {
  // Trips
  TRIP_CREATE: 'trips.create',
  TRIP_VIEW_OWN: 'trips.view_own',
  TRIP_VIEW_ALL: 'trips.view_all',
  TRIP_EDIT_OWN: 'trips.edit_own',
  TRIP_DELETE_OWN: 'trips.delete_own',

  // Submissions
  SUBMISSION_CREATE: 'submissions.create',
  SUBMISSION_VIEW_OWN: 'submissions.view_own',
  SUBMISSION_VIEW_ALL: 'submissions.view_all',
  SUBMISSION_SUBMIT: 'submissions.submit',
  SUBMISSION_RECALL: 'submissions.recall',

  // Approvals
  APPROVAL_MANAGER_VIEW: 'approvals.manager_view',
  APPROVAL_MANAGER_ACTION: 'approvals.manager_action',
  APPROVAL_FINANCE_VIEW: 'approvals.finance_view',
  APPROVAL_FINANCE_ACTION: 'approvals.finance_action',

  // Finance & Disbursements
  FINANCE_BATCH_CREATE: 'finance.batch_create',
  FINANCE_BATCH_PROCESS: 'finance.batch_process',
  FINANCE_BATCH_EXPORT: 'finance.batch_export',
  FINANCE_RATES_MANAGE: 'finance.rates_manage',

  // Policies
  POLICY_VIEW: 'policy.view',
  POLICY_MANAGE: 'policy.manage',

  // Fleet
  FLEET_VIEW: 'fleet.view',
  FLEET_MANAGE: 'fleet.manage',

  // Compliance & Tax
  COMPLIANCE_VIEW: 'compliance.view',
  COMPLIANCE_GENERATE_REPORTS: 'compliance.generate_reports',
  COMPLIANCE_RETENTION_MANAGE: 'compliance.retention_manage',

  // Audit
  AUDIT_VIEW: 'audit.view',

  // Admin
  ADMIN_USERS_MANAGE: 'admin.users_manage',
  ADMIN_ORGS_MANAGE: 'admin.orgs_manage',
  ADMIN_ROLES_MANAGE: 'admin.roles_manage',
  ADMIN_SETTINGS_MANAGE: 'admin.settings_manage',
} as const;

export const ROLE_PERMISSIONS: Record<AppRole, string[]> = {
  EMPLOYEE: [
    PERMISSIONS.TRIP_CREATE,
    PERMISSIONS.TRIP_VIEW_OWN,
    PERMISSIONS.TRIP_EDIT_OWN,
    PERMISSIONS.TRIP_DELETE_OWN,
    PERMISSIONS.SUBMISSION_CREATE,
    PERMISSIONS.SUBMISSION_VIEW_OWN,
    PERMISSIONS.SUBMISSION_SUBMIT,
    PERMISSIONS.SUBMISSION_RECALL,
    PERMISSIONS.FLEET_VIEW,
    PERMISSIONS.POLICY_VIEW,
  ],
  MANAGER: [
    PERMISSIONS.TRIP_CREATE,
    PERMISSIONS.TRIP_VIEW_OWN,
    PERMISSIONS.TRIP_VIEW_ALL,
    PERMISSIONS.TRIP_EDIT_OWN,
    PERMISSIONS.SUBMISSION_CREATE,
    PERMISSIONS.SUBMISSION_VIEW_OWN,
    PERMISSIONS.SUBMISSION_VIEW_ALL,
    PERMISSIONS.SUBMISSION_SUBMIT,
    PERMISSIONS.SUBMISSION_RECALL,
    PERMISSIONS.APPROVAL_MANAGER_VIEW,
    PERMISSIONS.APPROVAL_MANAGER_ACTION,
    PERMISSIONS.FLEET_VIEW,
    PERMISSIONS.POLICY_VIEW,
    PERMISSIONS.COMPLIANCE_VIEW,
  ],
  FINANCE: [
    PERMISSIONS.TRIP_VIEW_ALL,
    PERMISSIONS.SUBMISSION_VIEW_ALL,
    PERMISSIONS.APPROVAL_FINANCE_VIEW,
    PERMISSIONS.APPROVAL_FINANCE_ACTION,
    PERMISSIONS.FINANCE_BATCH_CREATE,
    PERMISSIONS.FINANCE_BATCH_PROCESS,
    PERMISSIONS.FINANCE_BATCH_EXPORT,
    PERMISSIONS.FINANCE_RATES_MANAGE,
    PERMISSIONS.FLEET_VIEW,
    PERMISSIONS.POLICY_VIEW,
    PERMISSIONS.COMPLIANCE_VIEW,
    PERMISSIONS.COMPLIANCE_GENERATE_REPORTS,
    PERMISSIONS.AUDIT_VIEW,
  ],
  COMPLIANCE_ADMIN: [
    PERMISSIONS.TRIP_VIEW_ALL,
    PERMISSIONS.SUBMISSION_VIEW_ALL,
    PERMISSIONS.POLICY_VIEW,
    PERMISSIONS.POLICY_MANAGE,
    PERMISSIONS.FLEET_VIEW,
    PERMISSIONS.FLEET_MANAGE,
    PERMISSIONS.COMPLIANCE_VIEW,
    PERMISSIONS.COMPLIANCE_GENERATE_REPORTS,
    PERMISSIONS.COMPLIANCE_RETENTION_MANAGE,
    PERMISSIONS.AUDIT_VIEW,
  ],
  ORG_ADMIN: [
    ...Object.values(PERMISSIONS),
  ],
};

export function hasPermission(user: UserSession | null, permission: string): boolean {
  if (!user) return false;
  if (user.isSuperadmin) return true;
  if (user.permissions && user.permissions.includes(permission)) return true;
  const rolePerms = ROLE_PERMISSIONS[user.role] || [];
  return rolePerms.includes(permission);
}

export function canAccessPath(user: UserSession | null, path: string): boolean {
  if (!user) return false;
  if (user.isSuperadmin || user.role === 'ORG_ADMIN') return true;

  if (path.startsWith('/app/manager') || path.startsWith('/manager')) {
    return user.role === 'MANAGER';
  }
  if (path.startsWith('/app/finance') || path.startsWith('/finance')) {
    return user.role === 'FINANCE';
  }
  if (path.startsWith('/app/policies') || path.startsWith('/policies')) {
    return user.role === 'COMPLIANCE_ADMIN' || user.role === 'FINANCE' || user.role === 'MANAGER';
  }
  if (path.startsWith('/app/admin') || path.startsWith('/admin')) {
    return false;
  }
  if (path.startsWith('/app/audit') || path.startsWith('/audit') || path.startsWith('/app/compliance') || path.startsWith('/compliance')) {
    return user.role === 'COMPLIANCE_ADMIN' || user.role === 'FINANCE';
  }

  return true;
}
