import type { IJurisdictionProfileRepository } from '../../application/ports/repositories/IJurisdictionProfileRepository';
import { JurisdictionProfile } from '../../domain/accounting/JurisdictionProfile';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresJurisdictionProfileRepository
  extends BasePostgresRepository
  implements IJurisdictionProfileRepository
{
  private mapRowToEntity(row: any): JurisdictionProfile {
    return new JurisdictionProfile({
      id: row.id,
      jurisdictionCode: row.jurisdiction_code,
      countryCode: row.country_code,
      name: row.name,
      defaultDistanceUnit: row.default_distance_unit,
      defaultCurrency: row.default_currency,
      taxYearStartMonth: row.tax_year_start_month ? Number(row.tax_year_start_month) : 1,
      description: row.description,
      rulesMetadata: typeof row.rules_metadata === 'object' && row.rules_metadata !== null ? row.rules_metadata : {},
      isActive: Boolean(row.is_active),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(id: string): Promise<JurisdictionProfile | null> {
    const result = await this.client.query(
      `SELECT id, jurisdiction_code, country_code, name, default_distance_unit,
              default_currency, tax_year_start_month, description, rules_metadata,
              is_active, created_at, updated_at
       FROM jurisdiction_profiles
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByCode(code: string): Promise<JurisdictionProfile | null> {
    const result = await this.client.query(
      `SELECT id, jurisdiction_code, country_code, name, default_distance_unit,
              default_currency, tax_year_start_month, description, rules_metadata,
              is_active, created_at, updated_at
       FROM jurisdiction_profiles
       WHERE UPPER(jurisdiction_code) = UPPER($1)`,
      [code.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listAll(): Promise<JurisdictionProfile[]> {
    const result = await this.client.query(
      `SELECT id, jurisdiction_code, country_code, name, default_distance_unit,
              default_currency, tax_year_start_month, description, rules_metadata,
              is_active, created_at, updated_at
       FROM jurisdiction_profiles
       ORDER BY country_code ASC, name ASC`
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(profile: JurisdictionProfile): Promise<void> {
    await this.client.query(
      `INSERT INTO jurisdiction_profiles (
         id, jurisdiction_code, country_code, name, default_distance_unit,
         default_currency, tax_year_start_month, description, rules_metadata,
         is_active, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        profile.id,
        profile.jurisdictionCode,
        profile.countryCode,
        profile.name,
        profile.defaultDistanceUnit,
        profile.defaultCurrency,
        profile.taxYearStartMonth,
        profile.description,
        JSON.stringify(profile.rulesMetadata),
        profile.isActive,
        profile.createdAt,
        profile.updatedAt,
      ]
    );
  }

  public async update(profile: JurisdictionProfile): Promise<void> {
    await this.client.query(
      `UPDATE jurisdiction_profiles
       SET jurisdiction_code = $2,
           country_code = $3,
           name = $4,
           default_distance_unit = $5,
           default_currency = $6,
           tax_year_start_month = $7,
           description = $8,
           rules_metadata = $9,
           is_active = $10,
           updated_at = $11
       WHERE id = $1`,
      [
        profile.id,
        profile.jurisdictionCode,
        profile.countryCode,
        profile.name,
        profile.defaultDistanceUnit,
        profile.defaultCurrency,
        profile.taxYearStartMonth,
        profile.description,
        JSON.stringify(profile.rulesMetadata),
        profile.isActive,
        profile.updatedAt,
      ]
    );
  }
}
