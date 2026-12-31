import { useState } from 'react';
import { Link } from 'react-router';
import { api, useApi } from '../lib/api';
import { formatDate } from '../lib/format';

export default function Notifications() {
  const { data, reload } = useApi('/notifications');
  const [open, setOpen] = useState(false);
  const items = data || [];
  const unread = items.filter((item) => !item.read).length;

  async function toggle() {
    setOpen(!open);
    if (!open) return;
    if (unread) {
      await api('/notifications/read', { method: 'POST' });
      reload();
    }
  }

  return (
    <div className="relative">
      <button onClick={toggle} aria-expanded={open} className="font-medium hover:text-brand">
        Updates
        {unread > 0 && (
          <span className="ml-1.5 rounded-full bg-brand px-2 py-0.5 text-sm text-white">{unread}</span>
        )}
      </button>
      {open && (
        <ul className="absolute right-0 z-10 mt-3 max-h-96 w-80 overflow-auto rounded-lg border border-line bg-white shadow-lg">
          {items.length === 0 && (
            <li className="p-4 text-muted">Vote for or follow an idea to hear about it here.</li>
          )}
          {items.map((item) => (
            <li key={item._id} className="border-b border-line last:border-0">
              <Link
                to={`/ideas/${item.idea}`}
                onClick={toggle}
                className={`block p-4 hover:bg-page ${item.read ? '' : 'font-semibold'}`}
              >
                {item.message}
                <span className="block text-sm font-normal text-muted">{formatDate(item.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
