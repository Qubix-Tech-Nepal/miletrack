import { JurisdictionProfile } from '../../../domain/accounting/JurisdictionProfile.ts';

export interface IJurisdictionProfileRepository {
  findById(id: string): Promise<JurisdictionProfile | null>;
  findByCode(code: string): Promise<JurisdictionProfile | null>;
  listAll(): Promise<JurisdictionProfile[]>;
  save(profile: JurisdictionProfile): Promise<void>;
  update(profile: JurisdictionProfile): Promise<void>;
}
