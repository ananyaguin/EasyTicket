import { Link } from 'react-router-dom'

const variants = {
  primary: 'bg-accent text-white hover:bg-[#4468d4]',
  secondary: 'bg-navy text-white hover:bg-navy-soft',
  outline: 'border border-line bg-white text-navy hover:bg-canvas',
  ghost: 'text-navy hover:bg-canvas',
}

export default function Button({
  variant = 'primary',
  to,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const styles = `inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${className}`

  if (to) {
    return (
      <Link to={to} className={styles} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={styles} {...props}>
      {children}
    </button>
  )
}
