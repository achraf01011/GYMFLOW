import type { Member, MemberFilters, MemberId, MemberInput, MemberPage, MemberPatch } from '../types/member';

export interface MembersService {
  listMembers(filters: MemberFilters): Promise<MemberPage>;
  getMember(id: MemberId): Promise<Member>;
  createMember(input: MemberInput): Promise<Member>;
  updateMember(id: MemberId, input: MemberPatch): Promise<Member>;
  archiveMember(id: MemberId): Promise<Member>;
}
