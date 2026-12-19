import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAllMembers } from '@/features/members/services/fetchAllMembers';
import { subscriptionApiService } from '../services/subscriptionApiService';
import type { CreateSubscriptionInput } from '../types/subscription';

export const adminSubscriptionKeys = {
  all: ['admin-subscriptions'] as const,
  members: ['admin-subscriptions', 'members'] as const,
  plans: ['admin-subscriptions', 'plans'] as const,
};

export function useAdminSubscriptionData() {
  const members = useQuery({ queryKey: adminSubscriptionKeys.members, queryFn: fetchAllMembers });
  const plans = useQuery({ queryKey: adminSubscriptionKeys.plans, queryFn: subscriptionApiService.listPlans });
  const subscriptions = useQuery({
    queryKey: [...adminSubscriptionKeys.all, members.data?.map((member) => member.id), plans.data?.map((plan) => plan.id)],
    queryFn: () => subscriptionApiService.listForMembers(members.data ?? [], plans.data ?? []),
    enabled: members.isSuccess && plans.isSuccess,
  });
  return { members, plans, subscriptions };
}

export function useCreateSubscription() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, input }: { memberId: string; input: CreateSubscriptionInput }) => subscriptionApiService.create(memberId, input),
    onSuccess: async () => client.invalidateQueries({ queryKey: adminSubscriptionKeys.all }),
  });
}
