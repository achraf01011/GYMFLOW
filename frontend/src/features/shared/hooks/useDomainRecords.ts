import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { domainService, type DomainCollection } from '../services/domainService';

export function useDomainRecords<K extends DomainCollection>(collection: K) {
  return useQuery({ queryKey: ['domain', collection], queryFn: () => domainService.list(collection) });
}

export function useUpdateDomainRecord(collection: DomainCollection) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => domainService.update(collection, id, patch),
    onSuccess: async () => {
      await Promise.all([client.invalidateQueries({ queryKey: ['domain'] }), client.invalidateQueries({ queryKey: ['dashboard'] })]);
    },
  });
}

export function useCreateDomainRecord(collection: DomainCollection) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (record: Record<string, unknown>) => domainService.createRecord(collection, record),
    onSuccess: async () => {
      await Promise.all([client.invalidateQueries({ queryKey: ['domain'] }), client.invalidateQueries({ queryKey: ['dashboard'] })]);
    },
  });
}
