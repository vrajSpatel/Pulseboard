import { useState } from 'react';
import { api, useApi } from '../lib/api';
import { IMPACTS, rankIdeas, riceScore } from '../lib/rice';

const inputsFor = (idea) =>
  idea.rice || { reach: idea.suggestedReach, impact: 1, confidence: 80, effort: 2 };

function Editor({ idea, draft, setDraft, rankBefore, rankAfter, onSave }) {
  const change = (e) => setDraft({ ...draft, [e.target.name]: Number(e.target.value) });
  const moved = rankBefore !== rankAfter;

  return (
    <form onSubmit={onSave} className="panel space-y-4 lg:sticky lg:top-5">
      <h2 className="text-lg font-semibold">{idea.title}</h2>
      <label className="block">
        <span className="font-medium">Reach</span>
        <span className="block text-sm text-muted">People per quarter. {idea.suggestedReach} voted or follow.</span>
        <input name="reach" type="number" min="0" required value={draft.reach} onChange={change} className="field mt-1" />
      </label>
      <label className="block">
        <span className="font-medium">Impact</span>
        <select name="impact" value={draft.impact} onChange={change} className="field mt-1">
          {IMPACTS.map(([value, name]) => <option key={value} value={value}>{name} ({value})</option>)}
        </select>
      </label>
      <label className="block">
        <span className="font-medium">Confidence: {draft.confidence}%</span>
        <input name="confidence" type="range" min="50" max="100" step="5" value={draft.confidence} onChange={change} className="mt-1 w-full accent-brand" />
      </label>
      <label className="block">
        <span className="font-medium">Effort in person-weeks: {draft.effort}</span>
        <input name="effort" type="range" min="0.5" max="12" step="0.5" value={draft.effort} onChange={change} className="mt-1 w-full accent-brand" />
      </label>
      <div className="flex items-end justify-between border-t border-line pt-4">
        <p>
          <span className="block text-3xl font-bold">{riceScore(draft)}</span>
          <span className="text-muted">
            {moved ? `Rank ${rankBefore} would become ${rankAfter}` : `Stays at rank ${rankBefore}`}
          </span>
        </p>
        <button className="button">Save score</button>
      </div>
    </form>
  );
}

export default function Prioritize() {
  const { data: ideas, error, reload } = useApi('/pm/ranking');
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);

  if (error) return <p role="alert">{error}</p>;
  if (!ideas) return null;

  const selected = ideas.find((idea) => idea._id === selectedId);
  const ranked = rankIdeas(ideas, selectedId, draft);
  const savedRank = new Map(ideas.map((idea, i) => [idea._id, i + 1]));

  function select(idea) {
    setSelectedId(idea._id);
    setDraft(inputsFor(idea));
  }

  async function save(e) {
    e.preventDefault();
    await api(`/pm/ideas/${selectedId}/rice`, { method: 'PUT', body: draft });
    reload();
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Prioritize</h1>
      <p className="mt-1 mb-6 max-w-2xl text-muted">
        RICE estimates how much good an idea does for each week of work. Pick an idea and change one
        input to see where it would land.
      </p>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <ol className="divide-y divide-line rounded-lg border border-line bg-white">
          {ranked.map((idea, i) => {
            const change = savedRank.get(idea._id) - (i + 1);
            return (
              <li key={idea._id}>
                <button
                  onClick={() => select(idea)}
                  aria-pressed={idea._id === selectedId}
                  className={`flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-page ${idea._id === selectedId ? 'bg-brand-soft' : ''}`}
                >
                  <span className="w-6 text-right text-muted tabular-nums">{i + 1}</span>
                  <span className="flex-1 font-medium">{idea.title}</span>
                  {change !== 0 && (
                    <span className="text-sm text-muted">{change > 0 ? `up ${change}` : `down ${-change}`}</span>
                  )}
                  <span className="w-20 text-right font-semibold tabular-nums">{idea.score ?? 'No score'}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {selected ? (
          <Editor
            idea={selected}
            draft={draft}
            setDraft={setDraft}
            rankBefore={savedRank.get(selectedId)}
            rankAfter={ranked.findIndex((idea) => idea._id === selectedId) + 1}
            onSave={save}
          />
        ) : (
          <p className="panel text-muted">Select an idea to score it.</p>
        )}
      </div>
    </>
  );
}
