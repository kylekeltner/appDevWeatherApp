// Allows the weather screen only after the API accepts a sign-in in this tab.
import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { signIn } from './api.js';
import LoginPage from './pages/LoginPage.jsx';
import WeatherPage from './pages/WeatherPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  async function handleSignIn(email, password) {
    const result = await signIn(email, password);
    setUser(result.user);
    navigate('/weather', { replace: true });
  }

  function handleSignOut() {
    setUser(null);
    navigate('/', { replace: true });
  }

  return (
    <>
      <header className="site-header">
        <div className="header-content">
          <span className="wordmark">myWeather</span>
          {user && (
            <div className="account">
              <span className="account-name">{user.firstName} {user.lastName}</span>
              <button className="text-button" type="button" onClick={handleSignOut}>Sign out</button>
            </div>
          )}
        </div>
      </header>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/weather" replace /> : <LoginPage onSignIn={handleSignIn} />} />
        <Route path="/weather" element={user ? <WeatherPage /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to={user ? '/weather' : '/'} replace />} />
      </Routes>
    </>
  );
}
