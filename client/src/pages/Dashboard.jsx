import { Link } from 'react-router';
import { useApi } from '../lib/api';
import { formatDate } from '../lib/format';
import BarList from '../components/BarList';
import WeekChart from '../components/WeekChart';

function Panel({ title, hint, children }) {
  return (
    <section className="panel">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mb-5 text-sm text-muted">{hint}</p>
      {children}
    </section>
  );
}

const ideaLink = (id, title) => <Link to={`/ideas/${id}`} className="hover:text-brand">{title}</Link>;

export default function Dashboard() {
  const { data, error } = useApi('/pm/dashboard');
  if (error) return <p role="alert">{error}</p>;
  if (!data) return null;
  const { topIdeas, categories, weeks, adoption, openIdeas, unscored } = data;

  return (
    <>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 mb-6 text-muted">
        {openIdeas} open ideas, {unscored} still <Link to="/prioritize" className="text-brand underline">waiting for a score</Link>.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Did they use it?" hint="Share of the people who asked for a feature and used it within 14 days of release">
          {adoption.length === 0 && <p>Ship an idea to start measuring adoption.</p>}
          <BarList
            max={100}
            unit="%"
            rows={adoption.map((item) => ({
              key: item.ideaId,
              label: ideaLink(item.ideaId, item.title),
              note: `${item.adopters} of ${item.requesters}, ${item.windowOpen ? 'still counting' : `shipped ${formatDate(item.shippedAt)}`}`,
              value: item.percent,
            }))}
          />
        </Panel>
        <Panel title="Votes per week" hint="Last ten weeks, by the Monday each week starts">
          <WeekChart weeks={weeks} />
        </Panel>
        <Panel title="Top ideas by RICE" hint="Reach × impact × confidence ÷ effort">
          {topIdeas.length === 0 && <p>No idea has a score yet.</p>}
          <BarList
            rows={topIdeas.map((idea) => ({
              key: idea._id,
              label: ideaLink(idea._id, idea.title),
              value: idea.rice.score,
            }))}
          />
        </Panel>
        <Panel title="Open ideas by category" hint="Merged and shipped ideas are left out">
          <BarList rows={categories.map(({ _id, count }) => ({ key: _id, label: _id, value: count }))} />
        </Panel>
      </div>
    </>
  );
}
