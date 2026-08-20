import type { IMileageTaxRecordRepository } from '../../application/ports/repositories/IMileageTaxRecordRepository';
import { MileageTaxRecord } from '../../domain/compliance/MileageTaxRecord';
import { Distance } from '../../domain/common/Distance';
import { Money } from '../../domain/common/Money';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresMileageTaxRecordRepository
  extends BasePostgresRepository
  implements IMileageTaxRecordRepository
{
  private mapRowToEntity(row: any): MileageTaxRecord {
    const currency = (row.currency || 'USD').toUpperCase();
    const totalDistance = Distance.from(this.toNumber(row.total_business_distance), 'MILES');
    const totalReimbursedAmount = Money.fromDecimal(this.toNumber(row.total_reimbursed_amount), currency);

    return new MileageTaxRecord({
      id: row.id,
      organizationId: row.organization_id,
      orgMemberId: row.org_member_id,
      jurisdictionProfileId: row.jurisdiction_profile_id,
      taxYear: Number(row.tax_year),
      totalBusinessDistance: totalDistance,
      totalReimbursedAmount,
      currency,
      exportFormat: row.export_format,
      generatedAt: this.toDate(row.generated_at) || new Date(),
      documentHash: row.document_hash,
      storageUrl: row.storage_url,
    });
  }

  public async findById(organizationId: string, id: string): Promise<MileageTaxRecord | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, jurisdiction_profile_id, tax_year,
              total_business_distance, total_reimbursed_amount, currency,
              export_format, generated_at, document_hash, storage_url
       FROM mileage_tax_records
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByMemberAndYear(
    organizationId: string,
    orgMemberId: string,
    taxYear: number
  ): Promise<MileageTaxRecord[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, jurisdiction_profile_id, tax_year,
              total_business_distance, total_reimbursed_amount, currency,
              export_format, generated_at, document_hash, storage_url
       FROM mileage_tax_records
       WHERE organization_id = $1 AND org_member_id = $2 AND tax_year = $3
       ORDER BY generated_at DESC`,
      [organizationId, orgMemberId, taxYear]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(record: MileageTaxRecord): Promise<void> {
    this.validateTenant(record.organizationId);
    await this.client.query(
      `INSERT INTO mileage_tax_records (
         id, organization_id, org_member_id, jurisdiction_profile_id, tax_year,
         total_business_distance, total_reimbursed_amount, currency,
         export_format, generated_at, document_hash, storage_url
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        record.id,
        record.organizationId,
        record.orgMemberId,
        record.jurisdictionProfileId,
        record.taxYear,
        record.totalBusinessDistance.value,
        record.totalReimbursedAmount.toRoundedDecimal(2),
        record.currency,
        record.exportFormat,
        record.generatedAt,
        record.documentHash,
        record.storageUrl,
      ]
    );
  }
}
