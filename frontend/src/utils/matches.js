export const matchNotice = 'Potential cancellation match — not confirmed seat availability.'

export function statusLabel(status) {
  return status === 'POTENTIAL' ? 'Potential' : status
}
