/**
 * Base domain error class with error codes and optional metadata.
 * Domain errors MUST NOT contain HTTP status codes.
 */
export abstract class DomainError extends Error {
  public abstract readonly code: string;
  public readonly metadata?: Readonly<Record<string, unknown>>;

  constructor(message: string, metadata?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    this.metadata = metadata ? Object.freeze({ ...metadata }) : undefined;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends DomainError {
  public readonly code = 'VALIDATION_ERROR';
}

export class StateTransitionError extends DomainError {
  public readonly code = 'INVALID_STATE_TRANSITION';
  constructor(
    entity: string,
    fromState: string,
    toState: string,
    reason?: string,
    metadata?: Record<string, unknown>
  ) {
    super(
      `Invalid state transition for ${entity} from '${fromState}' to '${toState}'${reason ? `: ${reason}` : ''}`,
      { entity, fromState, toState, reason, ...metadata }
    );
  }
}

export class PolicyViolationError extends DomainError {
  public readonly code = 'POLICY_VIOLATION';
  constructor(
    ruleKey: string,
    message: string,
    metadata?: Record<string, unknown>
  ) {
    super(`Policy violation [${ruleKey}]: ${message}`, { ruleKey, ...metadata });
  }
}

export class AuthorizationError extends DomainError {
  public readonly code = 'UNAUTHORIZED_ACCESS';
  constructor(message: string, metadata?: Record<string, unknown>) {
    super(message, metadata);
  }
}

export class ConcurrencyConflictError extends DomainError {
  public readonly code = 'CONCURRENCY_CONFLICT';
  constructor(message: string, metadata?: Record<string, unknown>) {
    super(message, metadata);
  }
}

export class EntityNotFoundError extends DomainError {
  public readonly code = 'ENTITY_NOT_FOUND';
  constructor(entity: string, id: string, metadata?: Record<string, unknown>) {
    super(`${entity} with id '${id}' was not found in the verified tenant context.`, { entity, id, ...metadata });
  }
}
