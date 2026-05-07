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

export const Layout = ({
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
    <div className="min-h-screen text-slate-100">
      <div className="mesh-overlay" />
      <div className="orb orb-cyan" />
      <div className="orb orb-amber" />
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-5 p-4 lg:p-6">
        <aside className="hidden w-72 shrink-0 flex-col rounded-3xl border border-slate-700/60 bg-slate-900/50 p-4 shadow-[0_20px_60px_rgba(3,8,20,0.45)] backdrop-blur-xl lg:flex">
          <div className="rounded-2xl border border-slate-700/60 bg-slate-950/55 p-4">
            <p className="text-[11px] uppercase tracking-[0.26em] text-cyan-200/80">Study Copilot</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Learn from your own material</h1>
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-slate-400">Signed in as {userName}</p>
          </div>

          <button onClick={onCreateChat} className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">
            <Plus className="h-4 w-4" /> New Chat
          </button>

          <p className="mb-2 mt-6 px-2 text-[11px] uppercase tracking-[0.18em] text-slate-500">Navigation</p>
          <nav className="space-y-1.5">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'border border-cyan-300/45 bg-cyan-300/10 text-cyan-100 shadow-[0_8px_24px_rgba(9,20,35,0.35)]'
                      : 'border border-transparent text-slate-300 hover:border-slate-700/70 hover:bg-slate-800/55 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 transition group-hover:scale-110 group-active:scale-95" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl border border-slate-700/60 bg-slate-950/60 p-4 text-sm text-slate-300">
            <p className="text-sm font-medium text-white">Workspace</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">Chats, summaries, and quizzes stay tied to your account.</p>
            <button onClick={onLogout} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600/80 px-3 py-2 text-xs uppercase tracking-[0.16em] text-slate-100 transition hover:border-cyan-300/55 hover:bg-slate-800/70">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </aside>
        <main className="flex-1 overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900/45 shadow-[0_24px_70px_rgba(3,8,20,0.5)] backdrop-blur-xl">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} className="h-full p-4 sm:p-6 lg:p-8">
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Study Copilot</p>
                <h1 className="text-xl font-semibold">Workspace</h1>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={onCreateChat} className="rounded-full border border-slate-600/80 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-slate-100">
                  New Chat
                </button>
                <button onClick={onLogout} className="rounded-full border border-slate-600/80 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-slate-100">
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
                      isActive ? 'border-cyan-300/70 bg-cyan-300/15 text-cyan-100' : 'border-slate-600/70 text-slate-300 hover:border-slate-400/70'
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
