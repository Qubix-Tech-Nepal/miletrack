import type { QueryResult, QueryResultRow } from 'pg';

export interface IDatabaseClient {
  query<R extends QueryResultRow = any, I extends any[] = any[]>(
    queryText: string,
    values?: I
  ): Promise<QueryResult<R>>;
}

export interface ITransactionalDatabaseClient extends IDatabaseClient {
  setTenantContext(organizationId: string): Promise<void>;
  release(): void | Promise<void>;
}
