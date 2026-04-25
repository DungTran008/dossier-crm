import type { LeadStatus } from '../../types';

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: 'bg-primary-fixed-dim/20 text-primary-container',
  contacted: 'bg-secondary-fixed-dim/20 text-secondary-container',
  consulting: 'bg-tertiary/10 text-tertiary',
  qualified: 'bg-tertiary-fixed-dim/20 text-on-tertiary-fixed-variant',
  purchased: 'bg-primary/10 text-primary',
  lost: 'bg-error-container/30 text-error',
};

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Mới',
  contacted: 'Đã liên hệ',
  consulting: 'Đang tư vấn',
  qualified: 'Đủ điều kiện',
  purchased: 'Đã mua',
  lost: 'Từ chối',
};

interface BadgeProps {
  status: LeadStatus;
  className?: string;
}

export default function Badge({ status, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status] || ''} ${className}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
