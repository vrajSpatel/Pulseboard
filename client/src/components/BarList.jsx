// Horizontal bars with one value per row. Pass max to fix the scale, such as 100 for percentages.
export default function BarList({ rows, max = Math.max(...rows.map((row) => row.value)), unit = '' }) {
  return (
    <ul className="space-y-3">
      {rows.map(({ key, label, note, value }) => (
        <li key={key}>
          <div className="mb-1 flex justify-between gap-4">
            <span>{label}</span>
            {note && <span className="shrink-0 text-sm text-muted">{note}</span>}
          </div>
          <div className="flex items-center gap-2 pr-14">
            <div className="h-4 rounded-r bg-brand" style={{ width: `${(value / max) * 100}%` }} />
            <span className="-mr-14 font-semibold tabular-nums">{value}{unit}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
