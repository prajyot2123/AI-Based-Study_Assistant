import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ChatPage } from './pages/ChatPage';
import { UploadPage } from './pages/UploadPage';
import { SummaryPage } from './pages/SummaryPage';
import { QuizPage } from './pages/QuizPage';
import {
  apiClient,
  clearActiveSessionId,
  clearAuthToken,
  getAuthToken,
  setActiveSessionId,
  setAuthToken,
} from './services/api';

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthMode = 'login' | 'signup';

const AuthGate = ({ mode, onAuthenticated }: { mode: AuthMode; onAuthenticated: (user: User, token: string) => void }) => {
  return <AuthPage mode={mode} onAuthenticated={onAuthenticated} />;
};

const RequireAuth = ({ user, children }: { user: User | null; children: ReactNode }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = getAuthToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await apiClient.me();
        setUser(response.data.data.user);
      } catch {
        clearAuthToken();
        clearActiveSessionId();
      } finally {
        setAuthLoading(false);
      }
    };

    bootstrap();
  }, []);

  const handleAuthenticated = (nextUser: User, token: string) => {
    setAuthToken(token);
    setUser(nextUser);
    navigate('/app', { replace: true });
  };

  const handleLogout = () => {
    clearAuthToken();
    clearActiveSessionId();
    setUser(null);
    navigate('/', { replace: true });
  };

  const createChat = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const response = await apiClient.createSession();
    const nextSessionId = response.data.data.userSession.sessionId;
    setActiveSessionId(nextSessionId);
    navigate(`/app/chat?sessionId=${encodeURIComponent(nextSessionId)}`);
  };

  if (authLoading) {
    return <div className="min-h-screen bg-slate-950 p-6 text-sm text-slate-300">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage isAuthenticated={Boolean(user)} />} />
      <Route path="/login" element={<AuthGate mode="login" onAuthenticated={handleAuthenticated} />} />
      <Route path="/signup" element={<AuthGate mode="signup" onAuthenticated={handleAuthenticated} />} />

      <Route
        path="/app"
        element={
          <RequireAuth user={user}>
            <AppLayout userName={user?.name || ''} onLogout={handleLogout} onCreateChat={createChat} />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage user={user} onCreateChat={createChat} />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="summary" element={<SummaryPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? '/app' : '/'} replace />} />
    </Routes>
  );
};

export default App;
