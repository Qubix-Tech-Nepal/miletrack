import { MileageTaxRecord } from '../../../domain/compliance/MileageTaxRecord.ts';

export interface IMileageTaxRecordRepository {
  findById(organizationId: string, id: string): Promise<MileageTaxRecord | null>;
  findByMemberAndYear(organizationId: string, orgMemberId: string, taxYear: number): Promise<MileageTaxRecord[]>;
  save(record: MileageTaxRecord): Promise<void>;
}
