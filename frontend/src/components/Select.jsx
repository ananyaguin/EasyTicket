import { useId } from 'react'

export default function Select({
  label,
  hint,
  error,
  id,
  name,
  options,
  placeholder,
  className = '',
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
      <select
        id={fieldId}
        name={name}
        aria-invalid={error ? 'true' : undefined}
        className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 ${error ? 'border-danger' : 'border-line'}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint && <p className="mt-1.5 text-xs leading-5 text-muted">{hint}</p>}
    </div>
  )
}
