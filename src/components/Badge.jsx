const CATEGORY_STYLES = {
  Scholarship: 'bg-navy-50 text-navy-800 border-navy-200/80',
  Internship: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  Fellowship: 'bg-purple-50 text-purple-700 border-purple-200/80',
  Competition: 'bg-orange-50 text-orange-700 border-orange-200/80',
};

const FUNDING_STYLES = {
  'Fully Funded': 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
  'Partially Funded': 'bg-gold-50 text-gold-700 border-gold-300/80',
  'Paid Internship': 'bg-sky-50 text-sky-700 border-sky-200/90',
};

const DEADLINE_STYLES = {
  open: 'bg-slate-100 text-slate-700 border-slate-200/80',
  soon: 'bg-amber-50 text-amber-800 border-amber-300/80',
  urgent: 'bg-rose-50 text-rose-700 border-rose-300/90',
  expired: 'bg-red-100 text-red-800 border-red-300/90',
};

export function CategoryBadge({ value, className = '' }) {
  if (!value) return null;
  const style = CATEGORY_STYLES[value] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${style} ${className}`}
    >
      {value}
    </span>
  );
}

export function FundingBadge({ value, className = '' }) {
  if (!value) return null;
  const style = FUNDING_STYLES[value] || 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {value}
    </span>
  );
}

export function LevelBadge({ value, className = '' }) {
  if (!value) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 ${className}`}
    >
      {value}
    </span>
  );
}

export function DeadlineBadge({ status, label, className = '' }) {
  const style = DEADLINE_STYLES[status] || DEADLINE_STYLES.open;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {label}
    </span>
  );
}
