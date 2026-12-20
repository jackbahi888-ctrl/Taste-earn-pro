import { CheckCircle2, Clock, XCircle } from 'lucide-react';

interface StatusTextProps {
  status: string;
}

export function StatusText({ status }: StatusTextProps) {
  if (status === 'Completed' || status === 'Delivered') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ok)] whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Rejected' || status === 'Refunded') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-bad)] whitespace-nowrap shrink-0">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-warn)] whitespace-nowrap shrink-0">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
