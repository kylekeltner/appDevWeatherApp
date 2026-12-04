// Allows the weather screen only after the API accepts a sign-in or registration in this tab.
import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { register, signIn } from './api.js';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import WeatherPage from './pages/WeatherPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  function startSession(result) {
    setUser(result.user);
    navigate('/weather', { replace: true });
  }

  async function handleSignIn(email, password) {
    startSession(await signIn(email, password));
  }

  async function handleRegister(details) {
    startSession(await register(details));
  }

  function handleSignOut() {
    setUser(null);
    navigate('/', { replace: true });
  }

  return (
    <>
      <header className="site-header">
        <div className="header-content">
          <span className="wordmark">WeatherBuddy</span>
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
        <Route path="/register" element={user ? <Navigate to="/weather" replace /> : <RegisterPage onRegister={handleRegister} />} />
        <Route path="/weather" element={user ? <WeatherPage /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to={user ? '/weather' : '/'} replace />} />
      </Routes>
    </>
  );
}
