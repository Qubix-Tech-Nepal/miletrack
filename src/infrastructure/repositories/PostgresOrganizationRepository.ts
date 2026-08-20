import type { IOrganizationRepository } from '../../application/ports/repositories/IOrganizationRepository';
import { Organization } from '../../domain/organization/Organization';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresOrganizationRepository extends BasePostgresRepository implements IOrganizationRepository {
  private mapRowToEntity(row: any): Organization {
    return new Organization({
      id: row.id,
      name: row.name,
      slug: row.slug,
      jurisdictionProfileId: row.jurisdiction_profile_id,
      status: row.status,
      defaultCurrency: row.default_currency,
      distanceUnit: row.distance_unit,
      retentionPolicyMonths: row.retention_policy_months ? Number(row.retention_policy_months) : 84,
      settings: typeof row.settings === 'object' && row.settings !== null ? row.settings : {},
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(id: string): Promise<Organization | null> {
    const result = await this.client.query(
      `SELECT id, name, slug, jurisdiction_profile_id, status, default_currency,
              distance_unit, retention_policy_months, settings, created_at, updated_at
       FROM organizations
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findBySlug(slug: string): Promise<Organization | null> {
    const result = await this.client.query(
      `SELECT id, name, slug, jurisdiction_profile_id, status, default_currency,
              distance_unit, retention_policy_months, settings, created_at, updated_at
       FROM organizations
       WHERE LOWER(slug) = LOWER($1)`,
      [slug.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(org: Organization): Promise<void> {
    await this.client.query(
      `INSERT INTO organizations (
         id, name, slug, jurisdiction_profile_id, status, default_currency,
         distance_unit, retention_policy_months, settings, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        org.id,
        org.name,
        org.slug,
        org.jurisdictionProfileId,
        org.status,
        org.defaultCurrency,
        org.distanceUnit,
        org.retentionPolicyMonths,
        JSON.stringify(org.settings),
        org.createdAt,
        org.updatedAt,
      ]
    );
  }

  public async update(org: Organization): Promise<void> {
    await this.client.query(
      `UPDATE organizations
       SET name = $2,
           slug = $3,
           jurisdiction_profile_id = $4,
           status = $5,
           default_currency = $6,
           distance_unit = $7,
           retention_policy_months = $8,
           settings = $9,
           updated_at = $10
       WHERE id = $1`,
      [
        org.id,
        org.name,
        org.slug,
        org.jurisdictionProfileId,
        org.status,
        org.defaultCurrency,
        org.distanceUnit,
        org.retentionPolicyMonths,
        JSON.stringify(org.settings),
        org.updatedAt,
      ]
    );
  }
}
