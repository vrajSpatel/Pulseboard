import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function VoteButton({ idea }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState({ voted: idea.voted, voteCount: idea.voteCount });
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!user) return navigate('/login');
    setBusy(true);
    try {
      setState(await api(`/ideas/${idea._id}/vote`, { method: state.voted ? 'DELETE' : 'PUT' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy || idea.status !== 'open'}
      aria-pressed={state.voted}
      aria-label={`Vote for ${idea.title}, ${state.voteCount} votes`}
      className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-md border font-semibold ${
        state.voted ? 'border-brand bg-brand text-white' : 'border-line bg-white enabled:hover:border-brand'
      }`}
    >
      <svg viewBox="0 0 12 8" className="w-3 fill-current" aria-hidden="true">
        <path d="M6 0l6 8H0z" />
      </svg>
      {state.voteCount}
    </button>
  );
}
