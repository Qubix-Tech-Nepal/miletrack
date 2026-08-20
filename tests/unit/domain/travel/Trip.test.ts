import { describe, it, expect } from 'vitest';
import { Trip } from '../../../../src/domain/travel/Trip.ts';
import { Distance } from '../../../../src/domain/common/Distance.ts';
import { ValidationError, StateTransitionError } from '../../../../src/domain/errors/DomainError.ts';

describe('Trip AggregateRoot', () => {
  const orgId = 'org-123';
  const memberId = 'mem-456';

  it('should initialize and calculate billable distance for one-way business trip', () => {
    const trip = new Trip({
      id: 'trip-1',
      organizationId: orgId,
      orgMemberId: memberId,
      tripDate: new Date('2025-01-15'),
      originAddress: '100 Main St',
      destinationAddress: '200 Client Way',
      manualDistance: Distance.miles(45),
      businessPurpose: 'Client consulting meeting',
      classification: 'BUSINESS',
    });

    expect(trip.status).toBe('DRAFT');
    expect(trip.finalBillableDistance.value).toBe(45);
    expect(trip.isEditable).toBe(true);
  });

  it('should apply round-trip multiplier and commute deduction correctly', () => {
    const trip = new Trip({
      id: 'trip-2',
      organizationId: orgId,
      orgMemberId: memberId,
      tripDate: new Date('2025-01-15'),
      originAddress: 'Home',
      destinationAddress: 'Client Office',
      manualDistance: Distance.miles(50),
      commuteDeductionDistance: Distance.miles(15),
      isRoundTrip: true, // 50 * 2 = 100 - 15 = 85
      businessPurpose: 'Onsite audit',
      classification: 'BUSINESS',
    });

    expect(trip.finalBillableDistance.value).toBe(85);
  });

  it('should result in 0 billable distance for personal classification', () => {
    const trip = new Trip({
      id: 'trip-3',
      organizationId: orgId,
      orgMemberId: memberId,
      tripDate: new Date('2025-01-15'),
      originAddress: 'Home',
      destinationAddress: 'Supermarket',
      manualDistance: Distance.miles(10),
      businessPurpose: 'Personal errand',
      classification: 'PERSONAL',
    });

    expect(trip.finalBillableDistance.value).toBe(0);
  });

  it('should enforce state machine transitions correctly', () => {
    const trip = new Trip({
      id: 'trip-4',
      organizationId: orgId,
      orgMemberId: memberId,
      tripDate: new Date('2025-01-15'),
      originAddress: 'Office',
      destinationAddress: 'Site B',
      manualDistance: Distance.miles(20),
      businessPurpose: 'Site visit',
    });

    expect(trip.status).toBe('DRAFT');

    trip.attachToSubmission();
    expect(trip.status).toBe('ATTACHED');

    trip.lockForApproval();
    expect(trip.status).toBe('LOCKED');
    expect(trip.isEditable).toBe(false);

    trip.settle();
    expect(trip.status).toBe('SETTLED');

    // Settled trips cannot transition or be modified
    expect(() => trip.detachFromSubmission()).toThrow(StateTransitionError);
  });

  it('should throw validation error if departure is after arrival', () => {
    expect(
      () =>
        new Trip({
          id: 'trip-5',
          organizationId: orgId,
          orgMemberId: memberId,
          tripDate: new Date('2025-01-15'),
          departureAt: new Date('2025-01-15T15:00:00Z'),
          arrivalAt: new Date('2025-01-15T14:00:00Z'),
          originAddress: 'A',
          destinationAddress: 'B',
          businessPurpose: 'Invalid trip',
        })
    ).toThrow(ValidationError);
  });
});
