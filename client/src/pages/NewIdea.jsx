import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { CATEGORIES, plural } from '../lib/format';

function useSimilar(title, description) {
  const [similar, setSimilar] = useState([]);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      if (title.trim().length < 4) return setSimilar([]);
      const query = new URLSearchParams({ title, description });
      const matches = await api(`/ideas/similar?${query}`).catch(() => []);
      if (current) setSimilar(matches);
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [title, description]);

  return similar;
}

export default function NewIdea() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: CATEGORIES[0] });
  const [error, setError] = useState('');
  const similar = useSimilar(form.title, form.description);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      const idea = await api('/ideas', { method: 'POST', body: form });
      navigate(`/ideas/${idea._id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return <p><Link to="/login" className="font-semibold text-brand underline">Log in</Link> to post an idea.</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
      <form onSubmit={submit} className="space-y-5">
        <h1 className="text-3xl font-bold">Post an idea</h1>
        <label className="block">
          <span className="font-medium">Title</span>
          <input name="title" value={form.title} onChange={change} required minLength={5} maxLength={100} className="field mt-1" />
        </label>
        <label className="block">
          <span className="font-medium">What would it help you do?</span>
          <textarea name="description" value={form.description} onChange={change} required maxLength={1000} rows={5} className="field mt-1" />
        </label>
        <label className="block">
          <span className="font-medium">Category</span>
          <select name="category" value={form.category} onChange={change} className="field mt-1">
            {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="button">Post idea</button>
      </form>

      <section aria-live="polite">
        <h2 className="text-lg font-semibold">Similar ideas</h2>
        {similar.length === 0 ? (
          <p className="mt-2 text-muted">If someone already asked for this, it will show up here while you type.</p>
        ) : (
          <>
            <p className="mt-2 text-muted">Voting for one of these counts for more than a second copy.</p>
            <ul className="mt-3 space-y-3">
              {similar.map((idea) => (
                <li key={idea._id}>
                  <Link to={`/ideas/${idea._id}`} className="panel block p-4 hover:border-brand">
                    <span className="font-semibold">{idea.title}</span>
                    <span className="block text-sm text-muted">
                      {idea.status === 'shipped' ? 'Already shipped' : plural(idea.voteCount, 'vote')}
                      {' · '}
                      {Math.round(idea.score * 100)}% similar
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
