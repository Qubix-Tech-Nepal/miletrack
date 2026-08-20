import { describe, it, expect } from 'vitest';
import { Submission } from '../../../../src/domain/reimbursement/Submission.ts';
import { SubmissionItem } from '../../../../src/domain/reimbursement/SubmissionItem.ts';
import { Distance } from '../../../../src/domain/common/Distance.ts';
import { ValidationError, StateTransitionError } from '../../../../src/domain/errors/DomainError.ts';

describe('Submission AggregateRoot & Workflow', () => {
  const orgId = 'org-123';
  const submitterId = 'submitter-1';
  const managerId = 'manager-2';
  const financeId = 'finance-3';

  function createSampleSubmission(): Submission {
    const sub = new Submission({
      id: 'sub-1',
      organizationId: orgId,
      submitterMemberId: submitterId,
      title: 'January 2025 Mileage',
    });

    const item1 = new SubmissionItem({
      id: 'item-1',
      organizationId: orgId,
      submissionId: 'sub-1',
      tripId: 'trip-1',
      billableDistanceSnapshot: Distance.miles(100),
      rateSnapshot: {
        rateCode: 'IRS_2025',
        rateValue: 0.67,
        rateCurrency: 'USD',
        rateUnit: 'MILES',
        rateEffectiveDate: new Date('2025-01-01'),
        rateSource: 'STANDARD_JURISDICTION',
      },
    });

    const item2 = new SubmissionItem({
      id: 'item-2',
      organizationId: orgId,
      submissionId: 'sub-1',
      tripId: 'trip-2',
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

    sub.addItem(item1);
    sub.addItem(item2);
    return sub;
  }

  it('should compute total distance and reimbursement accurately from items', () => {
    const sub = createSampleSubmission();
    expect(sub.totalDistance.value).toBe(150);
    // 150 * 0.67 = 100.50
    expect(sub.totalReimbursementAmount.toRoundedDecimal(2)).toBe(100.50);
    expect(sub.items.length).toBe(2);
    expect(sub.status).toBe('DRAFT');
  });

  it('should progress through complete multi-stage approval workflow', () => {
    const sub = createSampleSubmission();

    // 1. Employee submits
    sub.submit();
    expect(sub.status).toBe('SUBMITTED');
    expect(sub.submittedAt).toBeDefined();

    // 2. Manager approves
    sub.approveByManager(managerId, 'All trips look legitimate.');
    expect(sub.status).toBe('MANAGER_APPROVED');
    expect(sub.managerApprovedAt).toBeDefined();

    // 3. Finance reviews & approves
    sub.startFinanceReview(financeId);
    expect(sub.status).toBe('UNDER_FINANCE_REVIEW');

    sub.approveByFinance(financeId, 'Accounting validated.');
    expect(sub.status).toBe('FINANCE_APPROVED');
    expect(sub.financeApprovedAt).toBeDefined();

    // 4. Payment processing & paid
    sub.markProcessingPayment();
    expect(sub.status).toBe('PROCESSING_PAYMENT');

    sub.markPaid();
    expect(sub.status).toBe('PAID');
    expect(sub.paidAt).toBeDefined();

    // Verify all items are marked as DISBURSED
    expect(sub.items.every(i => i.itemStatus === 'DISBURSED')).toBe(true);

    // Verify all approval events are recorded in audit trail
    expect(sub.approvalEvents.length).toBe(6);
  });

  it('should prevent self-approval by submitter (Segregation of Duties)', () => {
    const sub = createSampleSubmission();
    sub.submit();

    // Submitter cannot approve their own submission
    expect(() => sub.approveByManager(submitterId)).toThrow(ValidationError);
  });

  it('should prevent submission of empty reimbursement claims', () => {
    const emptySub = new Submission({
      id: 'sub-empty',
      organizationId: orgId,
      submitterMemberId: submitterId,
      title: 'Empty Claim',
    });

    expect(() => emptySub.submit()).toThrow(ValidationError);
  });

  it('should handle rejection and recall correctly', () => {
    const sub = createSampleSubmission();
    sub.submit();

    // Submitter recalls to edit
    sub.recall(submitterId);
    expect(sub.status).toBe('DRAFT');

    // Re-submit
    sub.submit();
    expect(sub.status).toBe('SUBMITTED');

    // Manager rejects
    sub.reject(managerId, 'MANAGER_STAGE', 'Missing destination details');
    expect(sub.status).toBe('REJECTED');
  });
});
