import { useEffect, useState } from 'react';
import { ApiError, getCurrentUser, type User } from './lib/api';
import { Dashboard } from './pages/Dashboard';
import { LandingPage } from './pages/LandingPage';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(
    () => Boolean(sessionStorage.getItem('migratex_token')),
  );
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    const savedToken = sessionStorage.getItem('migratex_token');
    if (!savedToken) return;

    getCurrentUser(savedToken)
      .then((currentUser) => {
        setToken(savedToken);
        setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          sessionStorage.removeItem('migratex_token');
        } else {
          console.error('Unable to restore the MigrateX session:', error);
          setSessionError(
            error instanceof Error ? error.message : 'Unable to verify the saved session.',
          );
        }
      })
      .finally(() => setIsCheckingSession(false));
  }, []);

  const handleAuthenticated = (authenticatedUser: User, accessToken: string) => {
    sessionStorage.setItem('migratex_token', accessToken);
    setSessionError('');
    setToken(accessToken);
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('migratex_token');
    setToken(null);
    setUser(null);
  };

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#020B0A] text-sm text-[#A9B8B5]">
        Checking your MigrateX session...
      </main>
    );
  }

  if (user && token) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <LandingPage
      onAuthenticated={handleAuthenticated}
      sessionError={sessionError}
    />
  );
}

export default App;
