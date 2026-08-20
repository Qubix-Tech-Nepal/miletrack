import type { IPolicyRepository } from '../../application/ports/repositories/IPolicyRepository';
import { Policy, PolicyScope } from '../../domain/policy/Policy';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresPolicyRepository extends BasePostgresRepository implements IPolicyRepository {
  private mapRowToEntity(row: any): Policy {
    return new Policy({
      id: row.id,
      organizationId: row.organization_id,
      name: row.name,
      description: row.description,
      scope: row.scope,
      version: row.version ? Number(row.version) : 1,
      isActive: Boolean(row.is_active),
      priority: row.priority ? Number(row.priority) : 100,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<Policy | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, name, description, scope, version, is_active, priority, created_at, updated_at
       FROM policies
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string, scope?: PolicyScope): Promise<Policy[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, name, description, scope, version, is_active, priority, created_at, updated_at
      FROM policies
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];

    if (scope) {
      params.push(scope);
      query += ` AND scope = $${params.length}`;
    }

    query += ` ORDER BY priority ASC, name ASC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(policy: Policy): Promise<void> {
    this.validateTenant(policy.organizationId);
    await this.client.query(
      `INSERT INTO policies (
         id, organization_id, name, description, scope, version, is_active, priority, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        policy.id,
        policy.organizationId,
        policy.name,
        policy.description,
        policy.scope,
        policy.version,
        policy.isActive,
        policy.priority,
        policy.createdAt,
        policy.updatedAt,
      ]
    );
  }

  public async update(policy: Policy): Promise<void> {
    this.validateTenant(policy.organizationId);
    await this.client.query(
      `UPDATE policies
       SET name = $3,
           description = $4,
           scope = $5,
           version = $6,
           is_active = $7,
           priority = $8,
           updated_at = $9
       WHERE organization_id = $1 AND id = $2`,
      [
        policy.organizationId,
        policy.id,
        policy.name,
        policy.description,
        policy.scope,
        policy.version,
        policy.isActive,
        policy.priority,
        policy.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM policies WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
