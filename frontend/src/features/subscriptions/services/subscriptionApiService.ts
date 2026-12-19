import { axiosInstance } from '@/services/axiosInstance';
import { fetchAllMembers } from '@/features/members/services/fetchAllMembers';
import type { Member } from '@/features/members/types/member';
import type { CreateSubscriptionInput, Subscription } from '../types/subscription';
import type { SubscriptionPlan } from '../types/subscriptionPlan';

interface SubscriptionRow extends Subscription { member: Member | undefined; plan: SubscriptionPlan | undefined }

export const subscriptionApiService = {
  async listPlans(): Promise<SubscriptionPlan[]> {
    const response = await axiosInstance.get<SubscriptionPlan[]>('/v1/plans');
    return response.data;
  },

  async listForMember(memberId: string): Promise<Subscription[]> {
    const response = await axiosInstance.get<Subscription[]>(`/v1/members/${encodeURIComponent(memberId)}/subscriptions`);
    return response.data;
  },

  async listForAdmin(): Promise<SubscriptionRow[]> {
    const [members, plans] = await Promise.all([fetchAllMembers(), subscriptionApiService.listPlans()]);
    return subscriptionApiService.listForMembers(members, plans);
  },

  async listForMembers(members: Member[], plans: SubscriptionPlan[]): Promise<SubscriptionRow[]> {
    const subscriptionGroups: { member: Member; subscriptions: Subscription[] }[] = [];
    for (let index = 0; index < members.length; index += 10) {
      const batch = members.slice(index, index + 10);
      subscriptionGroups.push(...await Promise.all(batch.map(async (member) => ({
        member,
        subscriptions: await subscriptionApiService.listForMember(member.id),
      }))));
    }
    const memberById = new Map(members.map((member) => [member.id, member]));
    const planById = new Map(plans.map((plan) => [plan.id, plan]));
    return subscriptionGroups.flatMap(({ member, subscriptions }) => subscriptions.map((subscription) => ({
      ...subscription,
      member: memberById.get(subscription.memberId) ?? member,
      plan: planById.get(subscription.planId),
    })));
  },

  async create(memberId: string, input: CreateSubscriptionInput): Promise<Subscription> {
    const response = await axiosInstance.post<Subscription>(`/v1/members/${encodeURIComponent(memberId)}/subscriptions`, input);
    return response.data;
  },

  async listMembers(): Promise<Member[]> {
    return fetchAllMembers();
  },
};
