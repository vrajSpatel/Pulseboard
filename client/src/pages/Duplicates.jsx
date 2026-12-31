import { useState } from 'react';
import { Link } from 'react-router';
import { api, useApi } from '../lib/api';
import { plural } from '../lib/format';

function Side({ label, idea }) {
  return (
    <div>
      <p className="text-sm text-muted">{label} · {plural(idea.voteCount, 'vote')}</p>
      <Link to={`/ideas/${idea._id}`} className="text-lg font-semibold hover:text-brand">{idea.title}</Link>
      <p className="text-muted">{idea.description}</p>
    </div>
  );
}

export default function Duplicates() {
  const { data: pairs, error, reload } = useApi('/pm/duplicates');
  const [message, setMessage] = useState('');

  async function merge({ main, duplicate }) {
    try {
      const merged = await api('/pm/merge', {
        method: 'POST',
        body: { mainId: main._id, duplicateId: duplicate._id },
      });
      setMessage(`Merged. "${merged.title}" now has ${plural(merged.voteCount, 'vote')}.`);
    } catch (err) {
      setMessage(err.message);
    }
    reload();
  }

  if (error) return <p role="alert">{error}</p>;

  return (
    <>
      <h1 className="text-3xl font-bold">Possible duplicates</h1>
      <p className="mt-1 mb-6 max-w-2xl text-muted">
        Merging moves votes, followers and comments to the idea with more votes. Someone who voted for both still counts once.
      </p>
      {message && <p role="status" className="mb-4 rounded-md bg-brand-soft p-4 font-medium">{message}</p>}
      {pairs?.length === 0 && <p>No open ideas look alike right now.</p>}
      <ul className="space-y-4">
        {pairs?.map((pair) => (
          <li key={pair.main._id + pair.duplicate._id} className="panel">
            <div className="grid gap-5 md:grid-cols-2">
              <Side label="Keep" idea={pair.main} />
              <Side label="Merge in" idea={pair.duplicate} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p>
                <span className="font-semibold">{Math.round(pair.score * 100)}% similar</span>
                <span className="text-muted">, mostly because of: {pair.terms.join(', ')}</span>
              </p>
              <button onClick={() => merge(pair)} className="button">Merge</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
