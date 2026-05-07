import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001',
});

const TOKEN_KEY = 'ai-study-auth-token';
const ACTIVE_SESSION_KEY = 'ai-study-active-session-id';

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);
export const setAuthToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearAuthToken = () => localStorage.removeItem(TOKEN_KEY);

export const getActiveSessionId = () => localStorage.getItem(ACTIVE_SESSION_KEY);
export const setActiveSessionId = (sessionId: string) => localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
export const clearActiveSessionId = () => localStorage.removeItem(ACTIVE_SESSION_KEY);

const requireActiveSessionId = () => {
  const sessionId = getActiveSessionId();
  if (!sessionId) {
    throw new Error('No active chat selected. Create or open a chat from the dashboard first.');
  }
  return sessionId;
};

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiClient = {
  signup: async (payload: { name: string; email: string; password: string }) => api.post('/api/auth/signup', payload),
  login: async (payload: { email: string; password: string }) => api.post('/api/auth/login', payload),
  me: async () => api.get('/api/auth/me'),
  listSessions: async () => api.get('/api/sessions'),
  createSession: async (title?: string) => api.post('/api/sessions', { title }),
  deleteSession: async (sessionId: string) => api.delete(`/api/sessions/${sessionId}`),
  listDocuments: async (sessionId?: string) =>
    api.get('/api/documents', {
      params: sessionId ? { sessionId } : undefined,
    }),
  uploadDocument: async (payload: FormData) => api.post('/api/documents', payload, { headers: { 'Content-Type': 'multipart/form-data' } }),
  askQuestion: async (question: string, documentId = 'all', sessionId = requireActiveSessionId()) =>
    api.post('/api/chat/ask', { sessionId, question, documentId }),
  chatHistory: async (sessionId = requireActiveSessionId()) => api.get('/api/chat/history', { params: { sessionId } }),
  summary: async (documentId: string, sessionId = requireActiveSessionId()) => api.post('/api/chat/summary', { sessionId, documentId }),
  quiz: async (documentId: string, count = 5, sessionId = requireActiveSessionId()) => api.post('/api/chat/quiz', { sessionId, documentId, count }),
};
