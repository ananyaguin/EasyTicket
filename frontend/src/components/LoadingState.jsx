export default function LoadingState({ label = 'Loading page' }) {
  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-8 text-sm text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden="true" />
      {label}
    </div>
  )
}
