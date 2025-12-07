import React, { useEffect, useState } from 'react';
import { Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiService } from '../services/apiService.js';

const OAuthCallbackPage = () => {
  const [error, setError] = useState(null);
  const { login } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        if (!code) {
          throw new Error('No authorization code received');
        }

        // Validate state for CSRF protection
        const storedState = localStorage.getItem('oauth_state');
        if (state !== storedState) {
          throw new Error('State mismatch - possible CSRF attack');
        }

        // Clear stored state
        localStorage.removeItem('oauth_state');

        const data = await apiService.oauthCallback(code, state);
        await login(data.token);
        
        // Redirect to dashboard
        window.location.href = '/dashboard';
      } catch (err) {
        setError(err.message);
        setTimeout(() => {
          window.location.href = '/login';
        }, 3000);
      }
    };

    handleCallback();
  }, [login]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center">
      <div className="text-center">
        {error ? (
          <>
            <p className="text-red-600 mb-4">{error}</p>
            <p className="text-slate-600">Redirecting to login...</p>
          </>
        ) : (
          <>
            <Loader size={32} className="animate-spin text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600">Completing authentication...</p>
          </>
        )}
      </div>
    </div>
  );
};

export default OAuthCallbackPage;
