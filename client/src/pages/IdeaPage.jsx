import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api, useApi } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatDate, plural } from '../lib/format';
import VoteButton from '../components/VoteButton';

function ShipForm({ idea, onShipped }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await api(`/pm/ideas/${idea._id}/ship`, { method: 'POST', body: { note } });
      onShipped();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-3">
      <h2 className="text-lg font-semibold">Ship this idea</h2>
      <label className="block">
        <span className="text-muted">Release note. It goes to the changelog and to everyone who voted or followed.</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} required maxLength={1000} rows={3} className="field mt-2" />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="button">Ship and notify</button>
    </form>
  );
}

function Comments({ idea, reload }) {
  const { user } = useAuth();
  const [body, setBody] = useState('');

  async function submit(e) {
    e.preventDefault();
    await api(`/ideas/${idea._id}/comments`, { method: 'POST', body: { body } });
    setBody('');
    reload();
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{plural(idea.comments.length, 'comment')}</h2>
      <ul className="space-y-4">
        {idea.comments.map((comment) => (
          <li key={comment._id}>
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">{comment.user.name}</span>
              {comment.user.role === 'pm' && ' (BiteRun team)'} on {formatDate(comment.createdAt)}
            </p>
            <p>{comment.body}</p>
          </li>
        ))}
      </ul>
      {user && (
        <form onSubmit={submit} className="mt-5 flex gap-3">
          <input value={body} onChange={(e) => setBody(e.target.value)} required maxLength={500} aria-label="Add a comment" placeholder="Add a comment" className="field" />
          <button className="button-plain">Send</button>
        </form>
      )}
    </section>
  );
}

export default function IdeaPage() {
  const { id } = useParams();
  const { user, isPm } = useAuth();
  const { data: idea, error, reload } = useApi(`/ideas/${id}`);

  if (error) return <p role="alert">{error}</p>;
  if (idea?._id !== id) return null;

  if (idea.mergedInto) {
    return (
      <p>
        "{idea.title}" was merged into{' '}
        <Link to={`/ideas/${idea.mergedInto._id}`} className="font-semibold text-brand underline">
          {idea.mergedInto.title}
        </Link>.
      </p>
    );
  }

  async function toggleFollow() {
    await api(`/ideas/${id}/follow`, { method: idea.following ? 'DELETE' : 'PUT' });
    reload();
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex gap-5">
        <VoteButton key={idea.status} idea={idea} />
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{idea.title}</h1>
          <p className="mt-1 text-muted">
            {idea.category} · posted by {idea.author.name} on {formatDate(idea.createdAt)} ·{' '}
            {plural(idea.followerCount, 'follower')}
          </p>
          <p className="mt-4 text-lg">{idea.description}</p>
        </div>
        {user && idea.status === 'open' && (
          <button onClick={toggleFollow} className="button-plain self-start">
            {idea.following ? 'Unfollow' : 'Follow'}
          </button>
        )}
      </div>
      {idea.release && (
        <div className="rounded-lg bg-brand-soft p-5">
          <p className="font-semibold">Shipped on {formatDate(idea.release.shippedAt)}</p>
          <p className="mt-1">{idea.release.note}</p>
        </div>
      )}
      {isPm && idea.status === 'open' && <ShipForm idea={idea} onShipped={reload} />}
      <Comments idea={idea} reload={reload} />
    </div>
  );
}
