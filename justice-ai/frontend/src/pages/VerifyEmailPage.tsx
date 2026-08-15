import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Scale, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError('Verification token is missing.');
      setLoading(false);
      return;
    }

    api.verifyEmail(token)
      .then((res) => setMessage(res.message))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center bg-slate-900 px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
        <Scale className="w-[600px] h-[600px] text-white" />
      </div>

      <div className="max-w-md w-full z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-600 rounded-xl text-white shadow-xl">
            <Scale className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Email Verification</h1>
          <p className="text-xs text-slate-400">Verifying your judicial portal account credentials</p>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 p-6 rounded-2xl shadow-2xl backdrop-blur-sm text-center space-y-4">
          {loading && (
            <div className="py-8 space-y-3">
              <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-300">Validating verification token...</p>
            </div>
          )}

          {error && !loading && (
            <div className="py-4 space-y-3">
              <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
              <h3 className="text-base font-semibold text-white">Verification Failed</h3>
              <p className="text-xs text-red-300">{error}</p>
              <div className="pt-2">
                <Link to="/login" className="inline-block px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-semibold">
                  Return to Sign In
                </Link>
              </div>
            </div>
          )}

          {message && !loading && (
            <div className="py-4 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="text-base font-semibold text-white">Account Verified!</h3>
              <p className="text-xs text-emerald-200">{message}</p>
              <div className="pt-2">
                <Link to="/login" className="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-600/30">
                  Proceed to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
