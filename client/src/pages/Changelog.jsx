import { Link } from 'react-router';
import { useApi } from '../lib/api';
import { formatDate, plural } from '../lib/format';

export default function Changelog() {
  const { data: releases } = useApi('/changelog');
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Changelog</h1>
      <p className="mt-1 text-muted">Ideas from this board that are now in BiteRun.</p>
      {releases?.length === 0 && <p className="mt-6">Nothing has shipped yet.</p>}
      <ul className="mt-6 divide-y divide-line">
        {releases?.map(({ _id, idea, note, shippedAt }) => (
          <li key={_id} className="grid gap-1 py-6 sm:grid-cols-[9rem_1fr]">
            <time dateTime={shippedAt} className="text-muted">{formatDate(shippedAt)}</time>
            <div>
              <Link to={`/ideas/${idea._id}`} className="text-xl font-semibold hover:text-brand">{idea.title}</Link>
              <p className="mt-1">{note}</p>
              <p className="mt-2 text-sm text-muted">{idea.category} · asked for by {plural(idea.voteCount, 'voter')}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
