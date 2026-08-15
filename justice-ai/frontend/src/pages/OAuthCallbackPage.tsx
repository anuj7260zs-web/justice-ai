import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { Scale, Loader2, AlertTriangle } from 'lucide-react';

export const OAuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const oauthError = searchParams.get('error');
  const [error, setError] = useState('');
  const { handleTokenLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Handle Google-side errors (cancellation, denied access, etc.)
    if (oauthError) {
      setError(oauthError);
      return;
    }

    if (!token) {
      setError('OAuth authentication failed: No access token was returned.');
      return;
    }

    handleTokenLogin(token)
      .then(() => {
        navigate('/dashboard', { replace: true });
      })
      .catch((err) => {
        setError(err.message || 'Failed to complete Google authentication.');
      });
  }, [token, oauthError, handleTokenLogin, navigate]);

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center bg-slate-900 px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
        <Scale className="w-[600px] h-[600px] text-white" />
      </div>

      <div className="max-w-md w-full z-10 space-y-6 text-center">
        <div className="inline-flex p-3 bg-indigo-600 rounded-xl text-white shadow-xl">
          <Scale className="w-8 h-8" />
        </div>

        <div className="bg-slate-800/90 border border-slate-700 p-6 rounded-2xl shadow-2xl backdrop-blur-sm space-y-4">
          {error ? (
            <div className="py-4 space-y-3">
              <AlertTriangle className="w-12 h-12 text-red-400 mx-auto" />
              <h3 className="text-base font-semibold text-white">Authentication Error</h3>
              <p className="text-xs text-red-300">{error}</p>
              <button
                onClick={() => navigate('/login')}
                className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <div className="py-8 space-y-3">
              <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
              <h3 className="text-base font-semibold text-white">Authenticating with Google...</h3>
              <p className="text-xs text-slate-400">Verifying session token and establishing secure portal session.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
