import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Login() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const user = await api(isNew ? '/auth/register' : '/auth/login', { method: 'POST', body });
      setUser(user);
      navigate(user.role === 'pm' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="panel mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">{isNew ? 'Create an account' : 'Log in'}</h1>
      {isNew && (
        <label className="block">
          <span className="font-medium">Name</span>
          <input name="name" required maxLength={60} autoComplete="name" className="field mt-1" />
        </label>
      )}
      <label className="block">
        <span className="font-medium">Email</span>
        <input name="email" type="email" required autoComplete="email" className="field mt-1" />
      </label>
      <label className="block">
        <span className="font-medium">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          className="field mt-1"
        />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="button w-full">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setIsNew(!isNew)} className="w-full text-brand underline">
        {isNew ? 'I already have an account' : 'I need an account'}
      </button>
    </form>
  );
}
