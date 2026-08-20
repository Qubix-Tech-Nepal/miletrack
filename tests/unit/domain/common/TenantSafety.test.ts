import { describe, it, expect } from 'vitest';
import { Trip } from '../../../../src/domain/travel/Trip.ts';
import { TripFlag } from '../../../../src/domain/travel/TripFlag.ts';
import { Submission } from '../../../../src/domain/reimbursement/Submission.ts';
import { SubmissionItem } from '../../../../src/domain/reimbursement/SubmissionItem.ts';
import { Distance } from '../../../../src/domain/common/Distance.ts';
import { ValidationError } from '../../../../src/domain/errors/DomainError.ts';

describe('Multi-Tenant Cross-Tenant Boundary Enforcement', () => {
  it('should prevent construction of TenantScopedEntity with empty organizationId', () => {
    expect(
      () =>
        new Trip({
          id: 'trip-1',
          organizationId: '',
          orgMemberId: 'mem-1',
          tripDate: new Date('2025-01-15'),
          originAddress: 'A',
          destinationAddress: 'B',
          businessPurpose: 'Meeting',
        })
    ).toThrow(ValidationError);
  });

  it('should reject attaching a child entity belonging to a different tenant', () => {
    const tripOrgA = new Trip({
      id: 'trip-1',
      organizationId: 'org-AAA',
      orgMemberId: 'mem-1',
      tripDate: new Date('2025-01-15'),
      originAddress: 'A',
      destinationAddress: 'B',
      businessPurpose: 'Meeting',
    });

    const flagOrgB = new TripFlag({
      id: 'flag-1',
      organizationId: 'org-BBB',
      tripId: 'trip-1',
      ruleKey: 'MAX_DISTANCE',
      explanation: 'Flag from different org',
    });

    expect(() => tripOrgA.addFlag(flagOrgB)).toThrow(ValidationError);
  });

  it('should reject adding submission item belonging to a different organization', () => {
    const submissionOrgA = new Submission({
      id: 'sub-1',
      organizationId: 'org-AAA',
      submitterMemberId: 'mem-1',
      title: 'January Expense',
    });

    const itemOrgB = new SubmissionItem({
      id: 'item-1',
      organizationId: 'org-BBB',
      submissionId: 'sub-1',
      tripId: 'trip-1',
      billableDistanceSnapshot: Distance.miles(50),
      rateSnapshot: {
        rateCode: 'IRS_2025',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: new Date('2025-01-01'),
        rateSource: 'STANDARD_JURISDICTION',
      },
    });

    expect(() => submissionOrgA.addItem(itemOrgB)).toThrow(ValidationError);
  });
});
