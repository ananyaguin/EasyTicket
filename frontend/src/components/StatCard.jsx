export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-accent" aria-hidden="true" />}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-navy">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </article>
  )
}
