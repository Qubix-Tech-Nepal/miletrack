import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PostgresUserRepository } from './repositories/PostgresUserRepository';
import { PostgresTripRepository } from './repositories/PostgresTripRepository';
import { PostgresSubmissionRepository } from './repositories/PostgresSubmissionRepository';
import { PostgresAuditLogRepository } from './repositories/PostgresAuditLogRepository';
import { PostgresMileageRateRepository } from './repositories/PostgresMileageRateRepository';
import { Trip } from '../domain/travel/Trip';
import { Submission } from '../domain/reimbursement/Submission';
import { AuditLog } from '../domain/audit/AuditLog';
import { MileageRate } from '../domain/accounting/MileageRate';
import { Distance } from '../domain/common/Distance';
import { Money } from '../domain/common/Money';
import { validateTenantId } from './database/TenantSession';

describe('Phase 3 Infrastructure & Persistence Layer', () => {
  let mockClient: any;

  beforeEach(() => {
    mockClient = {
      query: vi.fn(),
    };
  });

  describe('TenantSession & Isolation Guard', () => {
    it('should allow valid UUIDs for tenant context', () => {
      const validUuid = '11111111-2222-3333-4444-555555555555';
      expect(() => validateTenantId(validUuid)).not.toThrow();
    });

    it('should reject invalid or malicious tenant IDs to prevent SQL injection or cross-tenant leakage', () => {
      expect(() => validateTenantId("'; DROP TABLE users; --")).toThrow();
      expect(() => validateTenantId('')).toThrow();
      expect(() => validateTenantId('invalid-uuid')).toThrow();
    });
  });

  describe('PostgresUserRepository', () => {
    it('should query user by id and map row to User domain entity', async () => {
      const repo = new PostgresUserRepository(mockClient);
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'user-1',
            email: 'admin@enterprise.com',
            password_hash: '$2b$12$e876...',
            first_name: 'Enterprise',
            last_name: 'Admin',
            phone_number: '+15551234567',
            avatar_url: null,
            is_superadmin: true,
            mfa_enabled: false,
            mfa_secret: null,
            email_verified_at: new Date('2026-01-01T00:00:00Z'),
            last_login_at: new Date('2026-01-01T00:00:00Z'),
            created_at: new Date('2026-01-01T00:00:00Z'),
            updated_at: new Date('2026-01-01T00:00:00Z'),
          },
        ],
      });

      const user = await repo.findById('user-1');
      expect(user).not.toBeNull();
      expect(user?.email).toBe('admin@enterprise.com');
      expect(user?.fullName).toBe('Enterprise Admin');
      expect(user?.isSuperadmin).toBe(true);
      expect(mockClient.query).toHaveBeenCalledWith(expect.stringContaining('SELECT'), ['user-1']);
    });
  });

  describe('PostgresTripRepository with Tenant Isolation', () => {
    const orgId = '11111111-1111-1111-1111-111111111111';

    it('should enforce tenant isolation in queries and findById', async () => {
      const repo = new PostgresTripRepository(mockClient);
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'trip-1',
            organization_id: orgId,
            org_member_id: 'member-1',
            vehicle_profile_id: null,
            project_cost_center_id: null,
            trip_date: new Date('2026-06-01'),
            departure_at: null,
            arrival_at: null,
            origin_address: '100 Main St',
            destination_address: '200 Market St',
            origin_latitude: '37.7749',
            origin_longitude: '-122.4194',
            destination_latitude: '37.7833',
            destination_longitude: '-122.4167',
            routed_distance: '15.50',
            manual_distance: null,
            commute_deduction_distance: '0.00',
            final_billable_distance: '15.50',
            distance_unit: 'MILES',
            business_purpose: 'Client Consultation',
            classification: 'BUSINESS',
            status: 'DRAFT',
            is_round_trip: false,
            notes: null,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });

      const trip = await repo.findById(orgId, 'trip-1');
      expect(trip).not.toBeNull();
      expect(trip?.organizationId).toBe(orgId);
      expect(trip?.finalBillableDistance.value).toBe(15.5);
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('organization_id = $1 AND id = $2'),
        [orgId, 'trip-1']
      );
    });

    it('should throw validation error when an invalid tenant ID is supplied to repository methods', async () => {
      const repo = new PostgresTripRepository(mockClient);
      await expect(repo.findById('malicious-tenant-id-or-empty', 'trip-1')).rejects.toThrow();
    });
  });

  describe('PostgresSubmissionRepository Concurrency & Locking', () => {
    const orgId = '22222222-2222-2222-2222-222222222222';

    it('should execute SELECT ... FOR UPDATE when findWithLock is called', async () => {
      const repo = new PostgresSubmissionRepository(mockClient);
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'sub-1',
            organization_id: orgId,
            submitter_member_id: 'member-1',
            title: 'June 2026 Mileage',
            period_start_date: new Date('2026-06-01'),
            period_end_date: new Date('2026-06-30'),
            status: 'SUBMITTED',
            total_distance: '120.00',
            total_reimbursement_amount: '80.40',
            currency: 'USD',
            submitted_at: new Date(),
            manager_approved_at: null,
            finance_approved_at: null,
            paid_at: null,
            notes: 'June client visits',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });

      const sub = await repo.findWithLock(orgId, 'sub-1');
      expect(sub).not.toBeNull();
      expect(sub?.status).toBe('SUBMITTED');
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('FOR UPDATE'),
        [orgId, 'sub-1']
      );
    });
  });

  describe('PostgresAuditLogRepository Append-Only Guarantees', () => {
    const orgId = '33333333-3333-3333-3333-333333333333';

    it('should persist immutable audit logs', async () => {
      const repo = new PostgresAuditLogRepository(mockClient);
      mockClient.query.mockResolvedValueOnce({ rows: [] });

      const log = new AuditLog({
        id: 'audit-1',
        organizationId: orgId,
        actorUserId: 'user-1',
        actorMemberId: 'member-1',
        eventCategory: 'APPROVAL',
        actionName: 'SUBMISSION_APPROVED_BY_MANAGER',
        targetEntityType: 'SUBMISSION',
        targetEntityId: 'sub-1',
      });

      await repo.save(log);
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        expect.arrayContaining([orgId, 'SUBMISSION_APPROVED_BY_MANAGER', 'SUBMISSION', 'sub-1'])
      );
    });
  });

  describe('PostgresMileageRateRepository Effective Rate Matching', () => {
    const orgId = '44444444-4444-4444-4444-444444444444';

    it('should query effective rate with date boundaries and fallback hierarchy', async () => {
      const repo = new PostgresMileageRateRepository(mockClient);
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'rate-1',
            organization_id: orgId,
            rate_code: 'IRS_2026',
            rate_type: 'STANDARD_JURISDICTION',
            rate_per_distance: '0.6700',
            currency: 'USD',
            distance_unit: 'MILES',
            effective_start_date: new Date('2026-01-01'),
            effective_end_date: null,
            vehicle_fuel_type: null,
            tier_min_distance: null,
            tier_max_distance: null,
            description: 'IRS Standard Rate',
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });

      const rate = await repo.findEffectiveRate(orgId, new Date('2026-06-15'));
      expect(rate).not.toBeNull();
      expect(rate?.rateCode).toBe('IRS_2026');
      expect(rate?.ratePerUnit).toBe(0.67);
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('effective_start_date <= $2'),
        [orgId, expect.any(Date)]
      );
    });
  });
});
