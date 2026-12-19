/**
 * Frontend member model. Identifiers and statuses remain subject to Backend
 * contract validation; IDs are treated as opaque strings by the UI.
 */
export type MemberId = string;

export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'LEAD';

export interface Member {
  id: MemberId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locationId: string;
  status: MemberStatus;
  birthDate?: string | null;
  /** Used only by the preserved Mock Adapter; the Backend contract has no avatar field. */
  avatarUrl?: string | null;
  createdAt: string;
  accountLinked?: boolean;
}

export interface MemberInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locationId: string;
  status?: MemberStatus;
  birthDate?: string | null;
  /** Used only by the preserved Mock Adapter; omitted from API requests. */
  avatarUrl?: string | null;
}

export type MemberPatch = Partial<MemberInput>;

export interface MemberFilters {
  page: number;
  pageSize: number;
  search?: string;
  status?: MemberStatus;
}

export interface MemberPage {
  items: Member[];
  page: number;
  pageSize: number;
  total: number;
}
