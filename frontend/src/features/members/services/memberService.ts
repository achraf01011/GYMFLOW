import { apiMembersService } from './apiMembersService';

export const membersService = apiMembersService;

// Compatibility with the earlier service API while new pages use pagination.
export const memberService = {
  ...membersService,
  async getMembers() {
    const result = await membersService.listMembers({ page: 1, pageSize: 100 });
    return result.items;
  },
};
