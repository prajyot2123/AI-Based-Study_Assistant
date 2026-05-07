import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, useSearchParams } from 'react-router-dom';
import { apiClient, getActiveSessionId, getAuthToken, setActiveSessionId } from '../services/api';

type SessionItem = {
  sessionId: string;
  title: string;
  messageCount: number;
};

type DocumentItem = {
  _id: string;
  originalName: string;
};

const formatMessageText = (value: unknown): string => {
  const raw = typeof value === 'string' ? value : value == null ? '' : String(value);
  return raw
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`{1,3}/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .trim();
};

export const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionIdState] = useState(searchParams.get('sessionId') || getActiveSessionId() || '');
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState('all');

  if (!getAuthToken()) {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    const nextSessionId = searchParams.get('sessionId') || getActiveSessionId();
    if (nextSessionId) {
      setSessionIdState(nextSessionId);
      setActiveSessionId(nextSessionId);
    }
  }, [searchParams]);

  useEffect(() => {
    apiClient
      .listSessions()
      .then((response) => {
        const items = response.data.data || [];
        setSessions(items);
      })
      .catch(() => setSessions([]));
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setMessages([]);
      setDocuments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      apiClient.chatHistory(sessionId).catch(() => ({ data: { data: [] } })),
      apiClient.listDocuments(sessionId).catch(() => ({ data: { data: [] } })),
    ]).then(([historyResponse, documentResponse]) => {
      setMessages(historyResponse.data.data || []);
      setDocuments(documentResponse.data.data || []);
      setSelectedDocumentId('all');
      setLoading(false);
    });
  }, [sessionId]);

  const changeSession = (nextSessionId: string) => {
    setSessionIdState(nextSessionId);
    if (nextSessionId) {
      setActiveSessionId(nextSessionId);
    }
  };

  const send = async () => {
    if (!input.trim()) return;
    
    const question = input;
    setInput('');
    setMessages((current) => [...current, { role: 'user', content: question }]);
    
    try {
      // If no sessionId, create a new session with title from first message
      let activeSessionId = sessionId;
      if (!activeSessionId) {
        const title = question.slice(0, 50); // Use first 50 chars as title
        const createResponse = await apiClient.createSession(title);
        activeSessionId = createResponse.data.data?.userSession?.sessionId || createResponse.data.data?.sessionId;
        if (!activeSessionId) {
          throw new Error('Unable to create a chat session');
        }
        setSessionIdState(activeSessionId);
        setActiveSessionId(activeSessionId);
        setSessions((current) => [
          { sessionId: activeSessionId, title, messageCount: 0 },
          ...current.filter((item) => item.sessionId !== activeSessionId),
        ]);
      }
      
      const response = await apiClient.askQuestion(question, selectedDocumentId, activeSessionId);
      setMessages((current) => [...current, { role: 'assistant', content: response.data.data.answer, sources: response.data.data.sources }]);
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages((current) => current.slice(0, -1)); // Remove user message on error
    }
  };

  return (
    <div className="grid gap-6">
      <div className="rounded-3xl border border-orange-200/30 bg-white/50 p-4 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-orange-600/75">Chat</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Ask grounded questions</h2>
          </div>
        </div>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-slate-600/85">
            <span className="mb-1 block uppercase tracking-[0.14em]">Session</span>
            <select
              value={sessionId}
              onChange={(event) => changeSession(event.target.value)}
              className="w-full rounded-xl border border-orange-200/40 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none"
            >
              <option value="">New session (starts on first message)</option>
              {sessions.map((item) => (
                <option key={item.sessionId} value={item.sessionId}>
                  {item.title || 'New chat'}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-slate-600/85">
            <span className="mb-1 block uppercase tracking-[0.14em]">Source</span>
            <select
              value={selectedDocumentId}
              onChange={(event) => setSelectedDocumentId(event.target.value)}
              className="w-full rounded-xl border border-orange-200/40 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none"
            >
              <option value="all">All documents</option>
              {documents.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.originalName}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="max-h-[58vh] space-y-4 overflow-y-auto pr-1">
          {loading ? (
            <div className="space-y-3">
              <div className="h-20 animate-pulse rounded-3xl bg-orange-200/10" />
              <div className="h-20 animate-pulse rounded-3xl bg-orange-200/10" />
            </div>
          ) : (
            messages.map((message, index) => (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`max-w-3xl rounded-3xl px-4 py-3 text-sm leading-6 ${
                  message.role === 'user' ? 'ml-auto bg-orange-500 text-white' : 'mx-auto bg-orange-50/60 text-slate-900'
                }`}
              >
                {formatMessageText(message.content)}
              </motion.div>
            ))
          )}
        </div>
        <div className="mt-6 flex gap-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && send()}
            placeholder="Ask about your documents..."
            className="flex-1 rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-slate-500/80 text-slate-900"
          />
          <button onClick={send} disabled={!input.trim()} className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-60">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
