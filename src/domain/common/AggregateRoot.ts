import { TenantScopedEntity } from './TenantScopedEntity.ts';

export interface IDomainEvent {
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly eventName: string;
  readonly aggregateId: string;
  readonly organizationId?: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

/**
 * Base AggregateRoot for managing transactional consistency boundaries
 * and recording uncommitted domain events.
 */
export abstract class AggregateRoot<TId = string> extends TenantScopedEntity<TId> {
  private readonly _domainEvents: IDomainEvent[] = [];

  protected addDomainEvent(event: IDomainEvent): void {
    this._domainEvents.push(event);
  }

  public get domainEvents(): readonly IDomainEvent[] {
    return Object.freeze([...this._domainEvents]);
  }

  public clearDomainEvents(): void {
    this._domainEvents.length = 0;
  }
}
