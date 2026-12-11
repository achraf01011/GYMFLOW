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
  avatarUrl?: string | null;
  createdAt: string;
}

export interface MemberInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locationId: string;
  status?: MemberStatus;
  birthDate?: string | null;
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
