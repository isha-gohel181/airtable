import React, { memo, useState } from 'react';
import { Loader } from 'lucide-react';
import AuthLayout from '../components/layouts/AuthLayout.jsx';
import { Button } from '../components/ui/button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiService } from '../services/apiService.js';

const LoginPage = memo(() => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { login } = useAuth();

  const handleAirtableLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { authUrl, state } = await apiService.getOAuthUrl();
      // Store state in localStorage for validation on callback
      localStorage.setItem('oauth_state', state);
      window.location.href = authUrl;
    } catch (err) {
      setError('Failed to initiate login. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      description="Connect your Airtable workspace to get started"
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <Button
          onClick={handleAirtableLogin}
          disabled={isLoading}
          className="w-full h-11"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader size={18} className="animate-spin" />
              Connecting...
            </>
          ) : (
            'Continue with Airtable'
          )}
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-slate-600">Create forms in seconds</span>
        </div>
      </div>

      <p className="text-xs text-slate-600 text-center">
        By connecting, you agree to our Terms of Service and Privacy Policy. We respect your data and only access what's needed to create forms.
      </p>
    </AuthLayout>
  );
});

LoginPage.displayName = 'LoginPage';

export default LoginPage;
