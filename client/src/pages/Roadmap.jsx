import { useState } from 'react';
import { Link } from 'react-router';
import { api, useApi } from '../lib/api';
import { useAuth } from '../lib/auth';
import { plural } from '../lib/format';

const COLUMNS = [
  ['now', 'Now', 'Being built'],
  ['next', 'Next', 'Coming after that'],
  ['later', 'Later', 'Planned, no date yet'],
];

function Card({ idea, isPm, onMove, onDrop }) {
  return (
    <li
      draggable={isPm}
      onDragStart={(e) => e.dataTransfer.setData('text/plain', idea._id)}
      onDrop={onDrop}
      className={`panel p-4 ${isPm ? 'cursor-grab' : ''}`}
    >
      <Link to={`/ideas/${idea._id}`} draggable={false} className="font-semibold hover:text-brand">
        {idea.title}
      </Link>
      <p className="text-sm text-muted">{idea.category} · {plural(idea.voteCount, 'vote')}</p>
      {isPm && (
        <select
          aria-label={`Move ${idea.title}`}
          value={idea.column}
          onChange={(e) => onMove(idea._id, e.target.value || null, 0)}
          className="mt-3 rounded border border-line bg-white px-2 py-1 text-sm"
        >
          {COLUMNS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          <option value="">Take off roadmap</option>
        </select>
      )}
    </li>
  );
}

function AddToRoadmap({ onMove }) {
  const { data: ideas } = useApi('/ideas');
  const available = ideas?.filter((idea) => idea.status === 'open' && !idea.column) || [];
  return (
    <select
      aria-label="Add an idea to Later"
      value=""
      onChange={(e) => onMove(e.target.value, 'later', 0)}
      className="field w-auto"
    >
      <option value="" disabled>Add an idea to Later</option>
      {available.map((idea) => <option key={idea._id} value={idea._id}>{idea.title}</option>)}
    </select>
  );
}

export default function Roadmap() {
  const { isPm } = useAuth();
  const { data: roadmap, reload } = useApi('/roadmap');
  const [target, setTarget] = useState(null);
  const [error, setError] = useState('');

  async function move(ideaId, column, index) {
    try {
      await api('/pm/roadmap/move', { method: 'POST', body: { ideaId, column, index } });
      setError('');
    } catch (err) {
      setError(err.message);
    }
    reload();
  }

  function drop(e, column, index) {
    e.preventDefault();
    e.stopPropagation();
    setTarget(null);
    move(e.dataTransfer.getData('text/plain'), column, index);
  }

  if (!roadmap) return null;
  const version = Object.values(roadmap).flat().map((idea) => idea._id).sort().join();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Roadmap</h1>
          <p className="mt-1 text-muted">
            {isPm ? 'Drag cards between columns. Followers hear about each move.' : 'What the BiteRun team is working on.'}
          </p>
        </div>
        {isPm && <AddToRoadmap key={version} onMove={move} />}
      </div>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {COLUMNS.map(([column, name, hint]) => (
          <section
            key={column}
            onDragOver={(e) => {
              if (!isPm) return;
              e.preventDefault();
              setTarget(column);
            }}
            onDrop={(e) => drop(e, column, roadmap[column].length)}
            className={`min-h-64 rounded-lg p-4 ${target === column ? 'bg-brand-soft' : 'bg-line/50'}`}
          >
            <h2 className="text-lg font-bold">{name}</h2>
            <p className="mb-4 text-sm text-muted">{hint}</p>
            <ul className="space-y-3">
              {roadmap[column].map((idea, index) => (
                <Card key={idea._id} idea={idea} isPm={isPm} onMove={move} onDrop={(e) => drop(e, column, index)} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
