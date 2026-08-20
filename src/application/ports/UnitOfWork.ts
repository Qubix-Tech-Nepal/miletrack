/**
 * Unit of Work interface to encapsulate database transactions and atomic commit/rollback.
 */
export interface IUnitOfWork {
  start(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  runInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
