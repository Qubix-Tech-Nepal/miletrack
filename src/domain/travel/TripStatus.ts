export type TripStatus = 'DRAFT' | 'ATTACHED' | 'LOCKED' | 'SETTLED' | 'VOIDED';
export type TripClassification = 'BUSINESS' | 'PERSONAL' | 'COMMUTE';

export const VALID_TRIP_TRANSITIONS: Record<TripStatus, readonly TripStatus[]> = {
  DRAFT: ['ATTACHED', 'VOIDED'],
  ATTACHED: ['DRAFT', 'LOCKED', 'VOIDED'],
  LOCKED: ['SETTLED'],
  SETTLED: [], // Settled trips cannot transition
  VOIDED: [], // Voided trips are terminal
};
