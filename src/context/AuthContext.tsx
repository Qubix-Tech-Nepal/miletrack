import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserSession, AppRole, OrganizationTenant } from '../types/app';
import { ROLE_PERMISSIONS } from '../lib/permissions';

interface AuthContextType {
  user: UserSession | null;
  tenant: OrganizationTenant | null;
  tenants: OrganizationTenant[];
  isLoading: boolean;
  isAuthenticated: boolean;
  switchTenant: (tenantId: string) => void;
  switchRole: (newRole: AppRole) => void;
  login: (email: string, pass: string, remember?: boolean) => Promise<{ success: boolean; error?: string }>;
  signup: (payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    organizationName: string;
    organizationSlug: string;
    industry?: string;
    countryCode?: string;
    distanceUnit?: 'MILES' | 'KILOMETERS';
    currency?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (newPass: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail: (token: string) => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (data: Partial<UserSession>) => void;
}

const DEFAULT_TENANTS: OrganizationTenant[] = [
  {
    id: 'org-enterprise-01',
    name: 'Apex Global Technologies Inc.',
    slug: 'apex-global',
    status: 'ACTIVE',
    defaultCurrency: 'USD',
    distanceUnit: 'MILES',
    retentionPolicyMonths: 84,
    jurisdictionCode: 'US_IRS',
    settings: {
      requireReceiptsOver: 75,
      autoCommuteDeduction: true,
      standardCommuteMiles: 12.0,
      weekendApprovalRequired: true,
    },
    createdAt: '2025-01-15T08:00:00Z',
  },
  {
    id: 'org-enterprise-02',
    name: 'Vanguard Logistics & Fleet Corp',
    slug: 'vanguard-fleet',
    status: 'ACTIVE',
    defaultCurrency: 'USD',
    distanceUnit: 'MILES',
    retentionPolicyMonths: 84,
    jurisdictionCode: 'US_IRS',
    settings: {
      requireReceiptsOver: 50,
      autoCommuteDeduction: true,
      standardCommuteMiles: 15.0,
      weekendApprovalRequired: true,
    },
    createdAt: '2025-03-20T08:00:00Z',
  },
];

const INITIAL_DEMO_USERS: Record<AppRole, UserSession> = {
  EMPLOYEE: {
    id: 'usr-emp-01',
    email: 'driver.staff@enterprise.io',
    firstName: 'Alex',
    lastName: 'Morgan',
    phoneNumber: '+1 (555) 234-8901',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    isSuperadmin: false,
    mfaEnabled: false,
    emailVerified: true,
    role: 'EMPLOYEE',
    organizationId: 'org-enterprise-01',
    organizationName: 'Apex Global Technologies Inc.',
    organizationSlug: 'apex-global',
    employeeNumber: 'EMP-9082',
    departmentId: 'dept-eng',
    departmentName: 'Field Engineering & Architecture',
    teamId: 'team-infra',
    teamName: 'Cloud Infrastructure',
    permissions: ROLE_PERMISSIONS['EMPLOYEE'],
  },
  MANAGER: {
    id: 'usr-mgr-02',
    email: 'team.manager@enterprise.io',
    firstName: 'Jordan',
    lastName: 'Taylor',
    phoneNumber: '+1 (555) 345-6789',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    isSuperadmin: false,
    mfaEnabled: true,
    emailVerified: true,
    role: 'MANAGER',
    organizationId: 'org-enterprise-01',
    organizationName: 'Apex Global Technologies Inc.',
    organizationSlug: 'apex-global',
    employeeNumber: 'MGR-1044',
    departmentId: 'dept-eng',
    departmentName: 'Engineering & Operations',
    teamId: 'team-ops',
    teamName: 'Systems Operations',
    permissions: ROLE_PERMISSIONS['MANAGER'],
  },
  FINANCE: {
    id: 'usr-fin-03',
    email: 'finance.controller@enterprise.io',
    firstName: 'Devon',
    lastName: 'Chen',
    phoneNumber: '+1 (555) 456-7890',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    isSuperadmin: false,
    mfaEnabled: true,
    emailVerified: true,
    role: 'FINANCE',
    organizationId: 'org-enterprise-01',
    organizationName: 'Apex Global Technologies Inc.',
    organizationSlug: 'apex-global',
    employeeNumber: 'FIN-3001',
    departmentId: 'dept-fin',
    departmentName: 'Corporate Treasury & Payroll',
    teamId: 'team-pay',
    teamName: 'ACH Disbursements',
    permissions: ROLE_PERMISSIONS['FINANCE'],
  },
  COMPLIANCE_ADMIN: {
    id: 'usr-cmp-04',
    email: 'compliance.officer@enterprise.io',
    firstName: 'Morgan',
    lastName: 'Sinclair',
    phoneNumber: '+1 (555) 567-8901',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    isSuperadmin: false,
    mfaEnabled: true,
    emailVerified: true,
    role: 'COMPLIANCE_ADMIN',
    organizationId: 'org-enterprise-01',
    organizationName: 'Apex Global Technologies Inc.',
    organizationSlug: 'apex-global',
    employeeNumber: 'CMP-7701',
    departmentId: 'dept-legal',
    departmentName: 'Legal & Regulatory Compliance',
    teamId: 'team-audit',
    teamName: 'Tax Audit & Statutory Policies',
    permissions: ROLE_PERMISSIONS['COMPLIANCE_ADMIN'],
  },
  ORG_ADMIN: {
    id: 'usr-adm-05',
    email: 'sysadmin@enterprise.io',
    firstName: 'Pat',
    lastName: 'Avery',
    phoneNumber: '+1 (555) 678-9012',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    isSuperadmin: true,
    mfaEnabled: true,
    emailVerified: true,
    role: 'ORG_ADMIN',
    organizationId: 'org-enterprise-01',
    organizationName: 'Apex Global Technologies Inc.',
    organizationSlug: 'apex-global',
    employeeNumber: 'ADM-0001',
    departmentId: 'dept-exec',
    departmentName: 'Executive Administration',
    teamId: 'team-platform',
    teamName: 'Enterprise Governance',
    permissions: ROLE_PERMISSIONS['ORG_ADMIN'],
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tenants, setTenants] = useState<OrganizationTenant[]>(() => {
    const saved = localStorage.getItem('emm_tenants');
    return saved ? JSON.parse(saved) : DEFAULT_TENANTS;
  });

  const [tenant, setTenant] = useState<OrganizationTenant | null>(() => {
    const savedId = localStorage.getItem('emm_current_tenant_id');
    const list = tenants.length > 0 ? tenants : DEFAULT_TENANTS;
    return list.find((t) => t.id === savedId) || list[0];
  });

  const [user, setUser] = useState<UserSession | null>(() => {
    const savedUser = localStorage.getItem('emm_current_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return INITIAL_DEMO_USERS['EMPLOYEE'];
      }
    }
    return INITIAL_DEMO_USERS['EMPLOYEE'];
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('emm_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('emm_current_user');
    }
  }, [user]);

  useEffect(() => {
    if (tenant) {
      localStorage.setItem('emm_current_tenant_id', tenant.id);
    }
    localStorage.setItem('emm_tenants', JSON.stringify(tenants));
  }, [tenant, tenants]);

  const switchTenant = (tenantId: string) => {
    const selected = tenants.find((t) => t.id === tenantId);
    if (selected) {
      setTenant(selected);
      if (user) {
        setUser({
          ...user,
          organizationId: selected.id,
          organizationName: selected.name,
          organizationSlug: selected.slug,
        });
      }
    }
  };

  const switchRole = (newRole: AppRole) => {
    const template = INITIAL_DEMO_USERS[newRole];
    if (template) {
      const updatedUser: UserSession = {
        ...template,
        organizationId: tenant?.id || template.organizationId,
        organizationName: tenant?.name || template.organizationName,
        organizationSlug: tenant?.slug || template.organizationSlug,
        permissions: ROLE_PERMISSIONS[newRole],
      };
      setUser(updatedUser);
    }
  };

  const login = async (email: string, pass: string, _remember = true): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (!email || !pass) {
        return { success: false, error: 'Email and password are required' };
      }

      if (pass.length < 6) {
        return { success: false, error: 'Invalid credentials. Password must be at least 6 characters.' };
      }

      // Check role mapping from email or default to matching demo user
      let matchedRole: AppRole = 'EMPLOYEE';
      if (email.toLowerCase().includes('manager')) matchedRole = 'MANAGER';
      else if (email.toLowerCase().includes('finance')) matchedRole = 'FINANCE';
      else if (email.toLowerCase().includes('compliance')) matchedRole = 'COMPLIANCE_ADMIN';
      else if (email.toLowerCase().includes('admin')) matchedRole = 'ORG_ADMIN';

      const base = INITIAL_DEMO_USERS[matchedRole];
      const newUser: UserSession = {
        ...base,
        id: `usr-${Date.now().toString(36)}`,
        email: email.trim().toLowerCase(),
        organizationId: tenant?.id || 'org-enterprise-01',
        organizationName: tenant?.name || 'Apex Global Technologies Inc.',
        organizationSlug: tenant?.slug || 'apex-global',
      };

      setUser(newUser);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Authentication failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    organizationName: string;
    organizationSlug: string;
    industry?: string;
    countryCode?: string;
    distanceUnit?: 'MILES' | 'KILOMETERS';
    currency?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!payload.email || !payload.password || !payload.firstName || !payload.lastName || !payload.organizationName) {
        return { success: false, error: 'All required fields must be completed' };
      }

      const cleanSlug = (payload.organizationSlug || payload.organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-')).replace(/--+/g, '-');

      const newOrg: OrganizationTenant = {
        id: `org-${Date.now().toString(36)}`,
        name: payload.organizationName.trim(),
        slug: cleanSlug,
        status: 'ACTIVE',
        defaultCurrency: payload.currency || 'USD',
        distanceUnit: payload.distanceUnit || 'MILES',
        retentionPolicyMonths: 84,
        jurisdictionCode: payload.countryCode === 'GB' ? 'UK_HMRC' : payload.countryCode === 'CA' ? 'CA_CRA' : 'US_IRS',
        settings: {
          industry: payload.industry || 'Technology',
          autoCommuteDeduction: true,
          standardCommuteMiles: 10.0,
        },
        createdAt: new Date().toISOString(),
      };

      const newUser: UserSession = {
        id: `usr-${Date.now().toString(36)}`,
        email: payload.email.trim().toLowerCase(),
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        isSuperadmin: false,
        mfaEnabled: false,
        emailVerified: true,
        role: 'ORG_ADMIN',
        organizationId: newOrg.id,
        organizationName: newOrg.name,
        organizationSlug: newOrg.slug,
        employeeNumber: 'ADM-0001',
        departmentName: 'Executive',
        teamName: 'Leadership',
        permissions: ROLE_PERMISSIONS['ORG_ADMIN'],
      };

      setTenants([newOrg, ...tenants]);
      setTenant(newOrg);
      setUser(newUser);

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Onboarding registration failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      setUser(null);
      localStorage.removeItem('emm_current_user');
    } finally {
      setIsLoading(false);
    }
  };

  const requestPasswordReset = async (email: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (!email) return { success: false, error: 'Valid email address is required' };
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (newPass: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (newPass.length < 8) return { success: false, error: 'Password must be at least 8 characters' };
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (_token: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (user) {
        setUser({ ...user, emailVerified: true });
      }
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = (data: Partial<UserSession>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        tenants,
        isLoading,
        isAuthenticated: Boolean(user),
        switchTenant,
        switchRole,
        login,
        signup,
        logout,
        requestPasswordReset,
        resetPassword,
        verifyEmail,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
