import { createMockId, insertMockRecord, listMockRecords, updateMockRecord, type MockDomainCollections } from '@/shared/mocks/mockDomainStore';

export type DomainCollection = keyof MockDomainCollections;
export const domainService = {
  list<K extends DomainCollection>(collection: K) { return listMockRecords(collection); },
  update<K extends DomainCollection>(collection: K, id: string, patch: Partial<MockDomainCollections[K]>) { return updateMockRecord(collection, id, patch); },
  create<K extends DomainCollection>(collection: K, record: Omit<MockDomainCollections[K], 'id'>) {
    const value = { ...record, id: createMockId(collection) } as MockDomainCollections[K];
    return insertMockRecord(collection, value);
  },
  createRecord(collection: DomainCollection, record: Record<string, unknown>) {
    const value = { ...record, id: createMockId(collection) } as MockDomainCollections[DomainCollection];
    return insertMockRecord(collection, value as never);
  },
};
