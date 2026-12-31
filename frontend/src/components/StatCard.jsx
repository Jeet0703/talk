export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'blue' }) {
  const toneStyles = {
    blue: 'bg-sky-50 text-brand-blue border-sky-100',
    teal: 'bg-teal-50 text-brand-teal border-teal-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    orange: 'bg-amber-50 text-amber-700 border-amber-100',
  };

  return (
    <div className="gov-card p-5 transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value ?? '—'}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl border p-2.5 ${toneStyles[tone] || toneStyles.blue}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
