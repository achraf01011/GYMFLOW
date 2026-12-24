import { membersService } from './memberService';
import type { Member } from '../types/member';

export async function fetchAllMembers(): Promise<Member[]> {
  const pageSize = 100;
  const firstPage = await membersService.listMembers({ page: 1, pageSize });
  const pages = Math.ceil(firstPage.total / pageSize);
  if (pages <= 1) return firstPage.items;
  const remaining = await Promise.all(
    Array.from({ length: pages - 1 }, (_, index) => membersService.listMembers({ page: index + 2, pageSize })),
  );
  return [...firstPage.items, ...remaining.flatMap((page) => page.items)];
}
