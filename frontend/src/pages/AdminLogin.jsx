import React, { useState } from 'react';
import apiService from '../services/apiService';

function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authState, setAuthState] = useState('idle'); // idle, authenticating, error
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthState('authenticating');
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setAuthState('error');
      setErrorMessage('Username and password are required');
      return;
    }

    try {
      const response = await apiService.authenticateAdmin(username, password);
      if (response.data) {
        onLoginSuccess(response.data);
        setAuthState('idle');
      }
    } catch (error) {
      setAuthState('error');
      setErrorMessage(error.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>🏦 Bank Management System</h1>
          <h2>Admin Login</h2>
          <p className="login-subtitle">Employee-Only Access</p>
        </div>

        {authState === 'error' && (
          <div className="login-error">
            <p>⚠️ {errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              disabled={authState === 'authenticating'}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={authState === 'authenticating'}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-button"
            disabled={authState === 'authenticating'}
          >
            {authState === 'authenticating' ? '🔐 Validating Credentials...' : 'Login'}
          </button>
        </form>

        <div className="login-info">
          <h4>Demo Credentials:</h4>
          <p><strong>Username:</strong> admin</p>
          <p><strong>Password:</strong> admin123</p>
        </div>

        <div className="login-notes">
          <p>
            <strong>State Machine (Authentication):</strong><br />
            LoggedOut → Authenticating (validates username/password) → LoggedIn ✓<br />
            Or: Authenticating → Display Error → LoggedOut
          </p>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }

        .login-box {
          background: white;
          padding: 3rem;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          width: 100%;
          max-width: 400px;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-header h1 {
          font-size: 2rem;
          margin: 0;
          color: #667eea;
        }

        .login-header h2 {
          font-size: 1.5rem;
          margin: 0.5rem 0 0 0;
          color: #333;
        }

        .login-subtitle {
          color: #999;
          margin: 0.5rem 0 0 0;
          font-size: 0.9rem;
        }

        .login-error {
          background-color: #f8d7da;
          color: #721c24;
          padding: 1rem;
          border-radius: 6px;
          margin-bottom: 1.5rem;
          border-left: 4px solid #e74c3c;
        }

        .login-error p {
          margin: 0;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #333;
        }

        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 1rem;
          transition: border-color 0.3s;
          box-sizing: border-box;
        }

        .form-group input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-group input:disabled {
          background-color: #f5f5f5;
          color: #999;
          cursor: not-allowed;
        }

        .login-button {
          width: 100%;
          padding: 0.75rem;
          font-size: 1rem;
          font-weight: 600;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .login-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .login-info {
          background-color: #e7f3ff;
          padding: 1rem;
          border-radius: 6px;
          margin-top: 2rem;
          border-left: 4px solid #0c63e4;
        }

        .login-info h4 {
          margin: 0 0 0.5rem 0;
          color: #084298;
        }

        .login-info p {
          margin: 0.3rem 0;
          font-size: 0.9rem;
          color: #084298;
        }

        .login-notes {
          background-color: #f9f9f9;
          padding: 1rem;
          border-radius: 6px;
          margin-top: 1rem;
          font-size: 0.85rem;
          color: #666;
          border: 1px solid #eee;
        }

        .login-notes p {
          margin: 0;
          line-height: 1.6;
        }

        @media (max-width: 600px) {
          .login-box {
            padding: 2rem;
            margin: 1rem;
          }

          .login-header h1 {
            font-size: 1.5rem;
          }

          .login-header h2 {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminLogin;
