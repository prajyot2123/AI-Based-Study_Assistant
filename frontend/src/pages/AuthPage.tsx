import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '../services/api';

type AuthMode = 'login' | 'signup';

type AuthPageProps = {
  mode: AuthMode;
  onAuthenticated: (user: { id: string; name: string; email: string }, token: string) => void;
};

export const AuthPage = ({ mode, onAuthenticated }: AuthPageProps) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const response = mode === 'login' ? await apiClient.login({ email, password }) : await apiClient.signup({ name, email, password });
      onAuthenticated(response.data.data.user, response.data.data.token);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900" style={{ background: 'linear-gradient(135deg, #faf9f7 0%, #f5f3f0 100%)' }}>
      <div className="mesh-overlay" />
      <div className="mx-auto flex min-h-screen max-w-[1200px] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-orange-200/30 bg-white/60 p-6 shadow-[0_16px_48px_rgba(212,119,79,0.06)] backdrop-blur-md sm:p-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-orange-600/75">Valuxa AI</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">{mode === 'login' ? 'Sign in to continue' : 'Create your account'}</h2>
            <p className="mt-2 text-sm text-slate-600/85">{mode === 'login' ? 'Access your workspace and continue your sessions.' : 'Start saving chats, documents, and study outputs.'}</p>
          </div>

          <div className="mt-6 space-y-3">
            {mode === 'signup' && (
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" className="w-full rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500/70 outline-none focus:border-orange-300/50 focus:bg-orange-50/30" />
            )}
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" className="w-full rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500/70 outline-none focus:border-orange-300/50 focus:bg-orange-50/30" />
            <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" className="w-full rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500/70 outline-none focus:border-orange-300/50 focus:bg-orange-50/30" />
          </div>

          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

          <button onClick={submit} disabled={submitting} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60">
            {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign up'} <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
            <Link to={mode === 'login' ? '/signup' : '/login'} className="text-orange-600 underline underline-offset-4 hover:text-orange-700">
              {mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Login'}
            </Link>
            <Link to="/" className="text-slate-600/60 hover:text-slate-700">
              Back
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
