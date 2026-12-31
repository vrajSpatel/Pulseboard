import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import Notifications from './Notifications';

const PUBLIC_LINKS = [
  ['/', 'Ideas'],
  ['/roadmap', 'Roadmap'],
  ['/changelog', 'Changelog'],
];
const PM_LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/prioritize', 'Prioritize'],
  ['/duplicates', 'Duplicates'],
];

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `border-b-2 py-4 font-medium ${isActive ? 'border-brand' : 'border-transparent text-muted hover:text-ink'}`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Layout() {
  const { user, setUser, isPm } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    navigate('/');
  }

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-5">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <img src="/favicon.svg" alt="" className="size-7" />
            Pulseboard
          </Link>
          <nav className="flex flex-wrap gap-x-5">
            {PUBLIC_LINKS.map(([to, label]) => (
              <NavItem key={to} to={to}>{label}</NavItem>
            ))}
            {isPm && <span className="my-4 w-px bg-line" />}
            {isPm && PM_LINKS.map(([to, label]) => <NavItem key={to} to={to}>{label}</NavItem>)}
          </nav>
          <div className="ml-auto flex items-center gap-4 py-3">
            {user ? (
              <>
                <Notifications />
                <span className="text-muted">{user.name}</span>
                <button onClick={logout} className="font-medium hover:text-brand">Log out</button>
              </>
            ) : (
              <Link to="/login" className="font-medium hover:text-brand">Log in</Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Outlet />
      </main>
    </>
  );
}
