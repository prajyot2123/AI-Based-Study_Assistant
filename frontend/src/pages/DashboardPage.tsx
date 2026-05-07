import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, FileText, MessageSquarePlus, UploadCloud, Sparkles, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient, clearActiveSessionId, getActiveSessionId, setActiveSessionId } from '../services/api';
import { StatCard } from '../components/StatCard';

type SessionItem = {
  sessionId: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
};

type DashboardPageProps = {
  user: { id: string; name: string; email: string } | null;
  onCreateChat?: () => Promise<void>;
};

const quickActions = [
  { title: 'Upload Documents', desc: 'Add source files to your workspace.', icon: FileText, href: '/app/upload' },
  { title: 'Generate Summary', desc: 'Turn selected notes into a concise summary.', icon: Sparkles, href: '/app/summary' },
  { title: 'Generate Quiz', desc: 'Build a quick MCQ set from your docs.', icon: Brain, href: '/app/quiz' },
];

export const DashboardPage = ({ user, onCreateChat }: DashboardPageProps) => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [stats, setStats] = useState({ documents: 0, messages: 0, ready: false });

  const activeCount = useMemo(() => sessions.length, [sessions]);

  useEffect(() => {
    const load = async () => {
      const [documentResponse, sessionResponse] = await Promise.all([
        apiClient.listDocuments().catch(() => ({ data: { data: [] } })),
        apiClient.listSessions().catch(() => ({ data: { data: [] } })),
      ]);
      const sessionItems = sessionResponse.data.data || [];
      const documentItems = documentResponse.data.data || [];
      setSessions(sessionItems);
      setDocuments(documentItems);
      const totalMessages = sessionItems.reduce((sum: number, item: SessionItem) => sum + (item.messageCount || 0), 0);
      setStats({ documents: documentItems.length, messages: totalMessages, ready: true });
    };

    load();
  }, []);

  const openChat = (sessionId: string) => {
    setActiveSessionId(sessionId);
    navigate(`/app/chat?sessionId=${encodeURIComponent(sessionId)}`);
  };

  const deleteSession = async (sessionId: string) => {
    if (!confirm('Delete this chat session? This action cannot be undone.')) return;
    try {
      await apiClient.deleteSession(sessionId);
      if (getActiveSessionId() === sessionId) {
        clearActiveSessionId();
      }
      setSessions((current) => current.filter((s) => s.sessionId !== sessionId));
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  };

  const openDocuments = () => navigate('/app/upload');

  return (
    <div className="space-y-5">
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }} className="rounded-2xl border border-orange-200/30 bg-white/50 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-orange-600/75">Workspace</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Your study control center</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={openDocuments} className="inline-flex items-center gap-2 rounded-xl border border-orange-200/50 bg-white/40 px-4 py-2.5 text-sm text-slate-700 transition hover:border-orange-300/60 hover:bg-orange-50/50">
              <UploadCloud className="h-4 w-4" /> Upload
            </button>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-3 md:grid-cols-3">
        <StatCard label="Active Threads" value={String(activeCount)} hint="Open conversations" onClick={() => navigate('/app/chat')} />
        <StatCard label="Indexed Sources" value={String(stats.documents)} hint="Managed study files" onClick={openDocuments} />
        <StatCard label="Total Exchanges" value={String(stats.messages)} hint="Tracked learning volume" onClick={() => navigate('/app/chat')} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-orange-200/30 bg-white/50 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-base font-medium text-slate-900">Recent Threads</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-600/75">{stats.ready ? 'Synced' : 'Loading'}</p>
          </div>
          {sessions.length === 0 ? (
            <div className="rounded-xl border border-orange-200/20 bg-orange-50/30 px-4 py-8 text-center text-sm text-slate-600">No threads yet. Start a new chat to begin.</div>
          ) : (
            <div className="space-y-2">
              {sessions.map((session) => (
                <div key={session.sessionId} className="group flex items-start gap-3 rounded-xl border border-orange-200/20 bg-orange-50/30 px-4 py-3 transition hover:border-orange-300/40 hover:bg-orange-100/40">
                  <button
                    onClick={() => openChat(session.sessionId)}
                    className="flex-1 text-left"
                  >
                    <p className="text-sm font-medium text-slate-900">{session.title || 'New chat'}</p>
                    <p className="mt-1 text-xs text-slate-600/75">{session.messageCount} messages • Last active {new Date(session.lastActiveAt).toLocaleString()}</p>
                  </button>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-slate-600/60 transition group-hover:translate-x-0.5 group-hover:text-orange-600/80" />
                    <button
                      onClick={() => deleteSession(session.sessionId)}
                      className="rounded-lg border border-rose-200/40 bg-rose-50/40 p-1.5 text-rose-600/80 transition hover:border-rose-300/60 hover:bg-rose-100/50"
                      title="Delete this chat"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-orange-200/30 bg-white/50 p-4 sm:p-5">
          <p className="text-base font-medium text-slate-900">Uploaded Documents</p>
          <p className="mt-1 text-sm text-slate-600/75">Interactive source list for this workspace.</p>
          <div className="mt-4 space-y-2">
            {documents.length === 0 ? (
              <div className="rounded-xl border border-orange-200/20 bg-orange-50/30 px-4 py-8 text-center text-sm text-slate-600">No documents yet. Upload a file to start indexing.</div>
            ) : (
              documents.slice(0, 4).map((doc) => (
                <button
                  key={doc._id}
                  onClick={openDocuments}
                  className="group flex w-full items-center justify-between rounded-xl border border-orange-200/20 bg-orange-50/30 px-4 py-3 text-left transition hover:border-orange-300/40 hover:bg-orange-100/40"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{doc.originalName}</p>
                    <p className="mt-1 text-xs text-slate-600/75">{doc.status || 'ready'}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-600/60 transition group-hover:translate-x-0.5 group-hover:text-orange-600/80" />
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.title} onClick={() => navigate(item.href)} className="group rounded-2xl border border-orange-200/30 bg-white/50 p-4 text-left transition hover:-translate-y-0.5 hover:border-orange-300/50 hover:bg-orange-50/40">
              <Icon className="h-4 w-4 text-orange-600" />
              <p className="mt-3 text-sm font-medium text-slate-900">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600/85">{item.desc}</p>
              <ArrowRight className="mt-3 h-4 w-4 text-slate-600/60 transition group-hover:translate-x-0.5 group-hover:text-orange-600" />
            </button>
          );
        })}
      </section>
    </div>
  );
};
