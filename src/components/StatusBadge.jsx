export default function StatusBadge({ status }) {
  const s = (status || 'lead').toLowerCase()
  return (
    <span className={`badge badge-${s} flex-shrink-0`}>
      {s}
    </span>
  )
}
