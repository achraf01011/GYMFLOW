import type { MemberStatus } from '../types/member';

const statusLabels: Record<MemberStatus, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  LEAD: 'Prospect',
};

const statusClasses: Record<MemberStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  INACTIVE: 'bg-zinc-100 text-zinc-600',
  LEAD: 'bg-amber-50 text-amber-700',
};

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClasses[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
