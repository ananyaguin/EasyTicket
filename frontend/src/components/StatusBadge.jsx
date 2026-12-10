const tones = {
  'Intention noted': 'bg-accent/15 text-accent',
  'Under review': 'bg-warning/15 text-warning',
  'Request noted': 'bg-accent/15 text-accent',
  Closed: 'bg-navy text-muted',
  Preview: 'bg-navy text-muted',
  Active: 'bg-accent text-[#090A0E]',
  Potential: 'bg-accent/15 text-accent',
  Withdrawn: 'bg-navy text-muted',
  Cancelled: 'bg-navy text-muted',
  Expired: 'bg-warning/15 text-warning',
  Enabled: 'bg-accent text-[#090A0E]',
  Disabled: 'bg-navy text-muted',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status] || tones.Preview}`}>
      {status}
    </span>
  )
}
