import { axiosInstance } from '@/services/axiosInstance';
import type { Member, MemberId, MemberInput, MemberPage, MemberPatch } from '../types/member';
import type { MembersService } from './membersService.types';

/** Uses the current OpenAPI proposal; the Spring Boot implementation is pending. */
export const apiMembersService: MembersService = {
  async listMembers(filters) {
    const response = await axiosInstance.get<MemberPage>('/members', { params: filters });
    return response.data;
  },

  async getMember(id: MemberId) {
    const response = await axiosInstance.get<Member>(`/members/${encodeURIComponent(id)}`);
    return response.data;
  },

  async createMember(input: MemberInput) {
    const response = await axiosInstance.post<Member>('/members', input);
    return response.data;
  },

  async updateMember(id: MemberId, input: MemberPatch) {
    const response = await axiosInstance.patch<Member>(`/members/${encodeURIComponent(id)}`, input);
    return response.data;
  },

  async archiveMember(id: MemberId) {
    const response = await axiosInstance.patch<Member>(`/members/${encodeURIComponent(id)}`, {
      status: 'INACTIVE',
    });
    return response.data;
  },
};
