export default function LoadingState({ label = 'Loading page', cards = false }) {
  if (cards) {
    return (
      <div role="status" aria-label={label} className="space-y-4">
        <p className="sr-only">{label}</p>
        {[0, 1].map((item) => (
          <div key={item} className="animate-pulse rounded-2xl border border-line bg-card p-5">
            <div className="h-5 w-2/3 rounded bg-canvas" />
            <div className="mt-3 h-4 w-1/2 rounded bg-canvas" />
            <div className="mt-6 h-10 rounded-xl bg-canvas" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl border border-line bg-card px-5 py-8 text-sm text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden="true" />
      {label}
    </div>
  )
}
