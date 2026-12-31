import { useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../lib/api';
import { CATEGORIES } from '../lib/format';
import VoteButton from '../components/VoteButton';

export default function Board() {
  const [sort, setSort] = useState('top');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const { data: ideas, error } = useApi(`/ideas?sort=${sort}&category=${category}`);

  const visible = ideas?.filter((idea) =>
    `${idea.title} ${idea.description}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">What should BiteRun build next?</h1>
          <p className="mt-1 text-muted">Vote for the ideas you want, or add your own.</p>
        </div>
        <Link to="/new" className="button">Post an idea</Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search ideas"
          aria-label="Search ideas"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field sm:w-64"
        />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="field w-auto">
          <option value="">All categories</option>
          {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="field w-auto">
          <option value="top">Most votes</option>
          <option value="new">Newest</option>
        </select>
      </div>

      {error && <p role="alert">{error}</p>}
      {visible?.length === 0 && <p className="panel text-muted">No ideas match. Try another search or post this one.</p>}
      <ul className="divide-y divide-line rounded-lg border border-line bg-white empty:hidden">
        {visible?.map((idea) => (
          <li key={idea._id} className="flex gap-4 p-4">
            <VoteButton idea={idea} />
            <Link to={`/ideas/${idea._id}`} className="group min-w-0 flex-1">
              <h2 className="text-lg font-semibold group-hover:text-brand">{idea.title}</h2>
              <p className="line-clamp-2 text-muted">{idea.description}</p>
            </Link>
            <div className="shrink-0 text-right text-sm text-muted max-sm:w-20">
              <p>{idea.category}</p>
              {idea.status === 'shipped' && <p className="font-semibold text-brand">Shipped</p>}
              {idea.column && <p className="font-semibold capitalize text-ink">On roadmap: {idea.column}</p>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
