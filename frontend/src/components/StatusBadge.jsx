const tones = {
  'Intention noted': 'bg-accent/10 text-navy',
  'Under review': 'bg-warning/20 text-[#8a5a10]',
  'Request noted': 'bg-accent/10 text-navy',
  Closed: 'bg-canvas text-muted',
  Preview: 'bg-canvas text-muted',
  Active: 'bg-success/10 text-success',
  Potential: 'bg-accent/10 text-navy',
  Withdrawn: 'bg-canvas text-muted',
  Cancelled: 'bg-canvas text-muted',
  Expired: 'bg-warning/20 text-[#8a5a10]',
  Enabled: 'bg-success/10 text-success',
  Disabled: 'bg-canvas text-muted',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status] || tones.Preview}`}>
      {status}
    </span>
  )
}
