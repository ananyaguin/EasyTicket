import { Link } from 'react-router-dom'

const variants = {
  primary: 'bg-accent text-[#090A0E] shadow-[0_0_28px_rgb(185_255_56_/_0.22)] hover:bg-lime-soft',
  secondary: 'bg-card text-ink hover:bg-navy-soft',
  outline: 'border border-line bg-transparent text-ink hover:border-accent',
  ghost: 'text-ink hover:bg-card',
}

export default function Button({
  variant = 'primary',
  to,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const styles = `inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold tracking-tight transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${className}`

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
