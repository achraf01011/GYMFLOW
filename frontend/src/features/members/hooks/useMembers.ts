import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MemberFilters, MemberId, MemberInput, MemberPatch } from '../types/member';
import { membersService } from '../services/memberService';
import { memberAccountApiService } from '../services/memberAccountApiService';

export const memberQueryKeys = {
  all: ['members'] as const,
  lists: () => [...memberQueryKeys.all, 'list'] as const,
  list: (filters: MemberFilters) => [...memberQueryKeys.lists(), filters] as const,
  details: () => [...memberQueryKeys.all, 'detail'] as const,
  detail: (id: MemberId) => [...memberQueryKeys.details(), id] as const,
};

export function useMembers(filters: MemberFilters) {
  return useQuery({
    queryKey: memberQueryKeys.list(filters),
    queryFn: () => membersService.listMembers(filters),
  });
}

export function useMember(id: MemberId) {
  return useQuery({
    queryKey: memberQueryKeys.detail(id),
    queryFn: () => membersService.getMember(id),
    enabled: Boolean(id),
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: MemberInput) => membersService.createMember(input),
    onSuccess: async (member) => {
      queryClient.setQueryData(memberQueryKeys.detail(member.id), member);
      await queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
    },
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: MemberId; input: MemberPatch }) =>
      membersService.updateMember(id, input),
    onSuccess: async (member) => {
      queryClient.setQueryData(memberQueryKeys.detail(member.id), member);
      await queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
    },
  });
}

export function useArchiveMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: MemberId) => membersService.archiveMember(id),
    onSuccess: async (member) => {
      queryClient.setQueryData(memberQueryKeys.detail(member.id), member);
      await queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
    },
  });
}

export function useLinkMemberAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, email }: { id: MemberId; email: string }) => memberAccountApiService.linkAccount(id, email),
    onSuccess: async (member) => {
      queryClient.setQueryData(memberQueryKeys.detail(member.id), member);
      await queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
    },
  });
}
