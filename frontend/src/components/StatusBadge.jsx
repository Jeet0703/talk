import { STATUS_STYLES } from '../utils/constants';

export default function StatusBadge({ status, label, className = '' }) {
  const normalized = String(status || 'DRAFT').toUpperCase().replace(/\s+/g, '_');
  const style = STATUS_STYLES[normalized] || {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
    label: status || 'UNKNOWN',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {label || style.label}
    </span>
  );
}
