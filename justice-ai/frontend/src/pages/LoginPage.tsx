import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { api } from '../services/api';
import { Scale, Lock, Mail, ShieldAlert, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(true);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.getAuthConfig()
      .then((cfg) => setDemoMode(cfg.demo_mode))
      .catch(() => setDemoMode(true));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Redirect to backend Google OAuth endpoint
    window.location.href = '/api/auth/google/login';
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setError('');
    try {
      await login(demoEmail, demoPass);
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center bg-slate-900 px-4 py-8 relative overflow-hidden">
      {/* Background judicial watermark decoration */}
      <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
        <Scale className="w-[600px] h-[600px] text-white" />
      </div>

      <div className="max-w-md w-full z-10 space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-600 rounded-xl text-white shadow-xl">
            <Scale className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">JusticeAI</h1>
          <p className="text-xs text-slate-400">AI Judiciary Case Backlog Reduction & Prioritization System</p>
        </div>

        {/* Mandatory Non-Autonomous Disclaimer Notice */}
        <div className="p-3 bg-amber-950/80 border border-amber-700/60 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block text-amber-300">Decision-Support System Notice</span>
            This AI platform recommends priorities & summaries. All judicial outputs require human review and approval.
          </div>
        </div>

        {/* Login Form Card */}
        <div className="bg-slate-800/90 border border-slate-700 p-6 rounded-2xl shadow-2xl backdrop-blur-sm space-y-5">
          {error && (
            <div className="p-3 bg-red-900/50 border border-red-700 rounded-lg text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Email + Password Form */}
          <form onSubmit={handleLogin} className="space-y-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="judge@justice.gov"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <Link to="/forgot-password" className="text-[11px] text-indigo-400 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-700 w-full"></div>
            <span className="bg-slate-800 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
              OR
            </span>
            <div className="border-t border-slate-700 w-full"></div>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-2.5 shadow-md border border-slate-300"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Registration Link */}
          <div className="text-center text-xs pt-1">
            <span className="text-slate-400">New user? </span>
            <Link to="/register" className="text-indigo-400 font-semibold hover:underline">
              Create Account
            </Link>
          </div>

          {/* Quick Demo Credentials Switcher (Controlled by DEMO_MODE) */}
          {demoMode && (
            <div className="pt-4 border-t border-slate-700/80 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block text-center">
                Quick Demo Login Shortcuts
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('judge@justice.gov', 'Judge@123')}
                  className="p-2 bg-slate-900/80 hover:bg-slate-700 border border-slate-700 rounded-lg text-left transition"
                >
                  <div className="font-semibold text-white">Judge</div>
                  <div className="text-[10px] text-slate-400">Justice A. K. Sharma</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('clerk@justice.gov', 'Clerk@123')}
                  className="p-2 bg-slate-900/80 hover:bg-slate-700 border border-slate-700 rounded-lg text-left transition"
                >
                  <div className="font-semibold text-white">Court Clerk</div>
                  <div className="text-[10px] text-slate-400">Ramesh Kumar</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('courtadmin@justice.gov', 'Admin@123')}
                  className="p-2 bg-slate-900/80 hover:bg-slate-700 border border-slate-700 rounded-lg text-left transition"
                >
                  <div className="font-semibold text-white">Court Admin</div>
                  <div className="text-[10px] text-slate-400">Sunita Verma</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('sysadmin@justice.gov', 'SysAdmin@123')}
                  className="p-2 bg-slate-900/80 hover:bg-slate-700 border border-slate-700 rounded-lg text-left transition"
                >
                  <div className="font-semibold text-white">Sys Admin</div>
                  <div className="text-[10px] text-slate-400">System Admin</div>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-[11px] text-slate-500">
          DEMO DATA — NOT REAL COURT RECORDS
        </div>
      </div>
    </div>
  );
};
