import { useId } from 'react'

export default function Input({
  label,
  hint,
  error,
  id,
  name,
  className = '',
  inputClassName = '',
  end,
  ...props
}) {
  const generatedId = useId()
  const fieldId = id || name || generatedId

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          aria-invalid={error ? 'true' : undefined}
          className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-muted/80 focus:border-accent focus:ring-2 focus:ring-accent/20 ${error ? 'border-danger' : 'border-line'} ${end ? 'pr-11' : ''} ${inputClassName}`}
          {...props}
        />
        {end && <div className="absolute inset-y-0 right-0 flex items-center pr-3">{end}</div>}
      </div>
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint && <p className="mt-1.5 text-xs leading-5 text-muted">{hint}</p>}
    </div>
  )
}
