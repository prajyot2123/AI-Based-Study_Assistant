import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Brain, LayoutDashboard, LogOut, MessageSquare, Plus, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

const links = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/chat', label: 'Chat', icon: MessageSquare },
  { to: '/app/upload', label: 'Documents', icon: UploadCloud },
  { to: '/app/summary', label: 'Summaries', icon: BookOpen },
  { to: '/app/quiz', label: 'Quizzes', icon: Brain },
];

export const AppLayout = ({
  userName,
  onLogout,
  onCreateChat,
}: {
  userName: string;
  onLogout: () => void;
  onCreateChat: () => void;
}) => {
  const location = useLocation();

  return (
    <div className="min-h-screen text-slate-900" style={{ background: 'linear-gradient(135deg, #faf9f7 0%, #f5f3f0 100%)' }}>
      <div className="mesh-overlay" />
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-5 p-4 lg:p-6">
        <aside className="hidden w-72 shrink-0 flex-col rounded-3xl border border-orange-200/40 bg-white/70 p-4 shadow-[0_12px_40px_rgba(212,119,79,0.08)] backdrop-blur-md lg:flex">
          <div className="rounded-2xl border border-orange-200/30 bg-white/50 p-4">
            <p className="text-[11px] uppercase tracking-[0.26em] text-orange-600/75">Valuxa AI</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">AI Study Workspace</h1>
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-slate-600/75">Signed in as {userName}</p>
          </div>

          <button onClick={onCreateChat} className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">
            <Plus className="h-4 w-4" /> New Chat
          </button>

          <p className="mb-2 mt-6 px-2 text-[11px] uppercase tracking-[0.18em] text-slate-500/75">Navigation</p>
          <nav className="space-y-1.5">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'border border-orange-300/60 bg-orange-100/50 text-orange-700 shadow-[0_6px_16px_rgba(212,119,79,0.12)]'
                      : 'border border-transparent text-slate-600 hover:border-orange-200/40 hover:bg-orange-50/40 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 transition group-hover:scale-110 group-active:scale-95" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-orange-200/30 bg-white/40 p-4 text-sm text-slate-600">
            <p className="text-sm font-medium text-slate-900">Workspace</p>
            <p className="mt-1 text-xs leading-5 text-slate-600/85">Chats, summaries, and quizzes stay tied to your account and source documents.</p>
            <button onClick={onLogout} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200/50 px-3 py-2 text-xs uppercase tracking-[0.16em] text-slate-700 transition hover:border-orange-300/60 hover:bg-orange-50/50">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-hidden rounded-3xl border border-orange-200/30 bg-white/60 shadow-[0_16px_48px_rgba(212,119,79,0.06)] backdrop-blur-md">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: 'easeOut' }} className="h-full p-4 sm:p-6 lg:p-8">
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-600/75">Valuxa AI</p>
                <h1 className="text-xl font-semibold text-slate-900">Workspace</h1>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={onCreateChat} className="rounded-full border border-orange-200/50 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-slate-700 bg-white/40">
                  New Chat
                </button>
                <button onClick={onLogout} className="rounded-full border border-orange-200/50 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-slate-700 bg-white/40">
                  Logout
                </button>
              </div>
            </div>
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {links.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                      isActive ? 'border-orange-300/70 bg-orange-100/50 text-orange-600' : 'border-orange-200/40 text-slate-600 hover:border-orange-200/70 hover:bg-orange-50/30'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};
