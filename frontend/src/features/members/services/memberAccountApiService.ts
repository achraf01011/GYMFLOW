import { axiosInstance } from '@/services/axiosInstance';
import type { Member, MemberId } from '../types/member';

export const memberAccountApiService = {
  async linkAccount(id: MemberId, email: string): Promise<Member> {
    const response = await axiosInstance.post<Member>(`/members/${encodeURIComponent(id)}/link-account`, { email });
    return response.data;
  },
};
