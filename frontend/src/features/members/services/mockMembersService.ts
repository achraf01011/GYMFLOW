import { seedMembers } from '../mocks/members';
import type { Member, MemberId, MemberPage } from '../types/member';
import type { MembersService } from './membersService.types';

let members = seedMembers.map((member) => ({ ...member }));
let nextId = 1;

export function getMockMembersSnapshot(): Member[] {
  return members.map(copyMember);
}

export class MemberNotFoundError extends Error {
  constructor(id: MemberId) {
    super(`Membre introuvable : ${id}`);
    this.name = 'MemberNotFoundError';
  }
}

function copyMember(member: Member): Member {
  return { ...member };
}

function findMember(id: MemberId): Member {
  const member = members.find((candidate) => candidate.id === id);
  if (!member) throw new MemberNotFoundError(id);
  return member;
}

export const mockMembersService: MembersService & { getMembers: () => Promise<Member[]> } = {
  async listMembers(filters): Promise<MemberPage> {
    const query = filters.search?.trim().toLocaleLowerCase() ?? '';
    const filtered = members
      .filter((member) => !filters.status || member.status === filters.status)
      .filter((member) => {
        if (!query) return true;
        return [member.firstName, member.lastName, member.email, member.phone]
          .some((value) => value.toLocaleLowerCase().includes(query));
      })
      .sort((left, right) => left.lastName.localeCompare(right.lastName));

    const page = Math.max(1, filters.page);
    const pageSize = Math.max(1, Math.min(100, filters.pageSize));
    const start = (page - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize).map(copyMember),
      page,
      pageSize,
      total: filtered.length,
    };
  },

  async getMember(id) {
    return copyMember(findMember(id));
  },

  async getMembers() {
    const result = await this.listMembers({ page: 1, pageSize: 100 });
    return result.items;
  },

  async createMember(input) {
    const now = new Date().toISOString();
    const member: Member = {
      ...input,
      id: `member-demo-new-${nextId++}`,
      status: input.status ?? 'LEAD',
      createdAt: now,
      birthDate: input.birthDate ?? null,
      avatarUrl: input.avatarUrl ?? null,
    };
    members = [member, ...members];
    return copyMember(member);
  },

  async updateMember(id, input) {
    const current = findMember(id);
    const updated: Member = { ...current, ...input };
    members = members.map((member) => (member.id === id ? updated : member));
    return copyMember(updated);
  },

  async archiveMember(id) {
    return this.updateMember(id, { status: 'INACTIVE' });
  },
};
