import type { RequestStatus } from '../types';

const config: Record<RequestStatus, { bg: string; text: string; label: string }> = {
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Pending' },
  APPROVED: { bg: 'bg-green-100', text: 'text-green-700', label: 'Approved' },
  REJECTED: { bg: 'bg-red-100', text: 'text-red-700', label: 'Rejected' },
  WITHDRAWN: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Withdrawn' },
  CANCELLATION_PENDING: {
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    label: 'Cancellation Pending',
  },
  CANCELLED: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Cancelled' },
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const { bg, text, label } = config[status] ?? {
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    label: status,
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
}
