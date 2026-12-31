const formatWeek = (week) =>
  new Date(week).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export default function WeekChart({ weeks }) {
  const max = Math.max(...weeks.map((week) => week.votes), 1);
  return (
    <ol className="flex h-56">
      {weeks.map(({ week, votes }, i) => (
        <li key={week} className="flex flex-1 flex-col items-center text-sm">
          <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-line">
            <span className="font-semibold">{votes}</span>
            <div className="w-6 rounded-t bg-brand" style={{ height: `${(votes / max) * 85}%` }} />
          </div>
          <span className={`pt-1 text-muted ${i % 2 ? 'max-sm:invisible' : ''}`}>{formatWeek(week)}</span>
        </li>
      ))}
    </ol>
  );
}
