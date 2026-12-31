import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail, Eye, EyeOff, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../api/client';
import { ROLES } from '../../utils/constants';

export default function LoginPage() {
  const { login, loading, enterPreviewSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const routeByRole = (role) => {
    if (role === ROLES.ADMIN) return '/admin';
    if (role === ROLES.CONSUMER) return '/consumer';
    return '/inspector';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email address and password.');
      return;
    }

    try {
      const user = await login({ email: email.trim(), password });
      navigate(routeByRole(user.role));
    } catch (err) {
      setError(extractApiError(err, 'Invalid credentials. Please try again.'));
    }
  };

  const handlePreview = (role) => {
    enterPreviewSession(role);
    navigate(routeByRole(role));
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="gov-card p-7 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-brand-blue">
            <Shield className="h-3.5 w-3.5" />
            Secure Portal Access
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Sign in to METRALENS</h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your Admin, Inspector, or Consumer workspace.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="inspector@metralens.gov.in"
                className="gov-input pl-10"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="gov-input pl-10 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="gov-btn-primary w-full py-2.5">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-brand-blue hover:underline">
            Register here
          </Link>
        </p>

        {/* UI Preview Launcher before Phase 4 Backend Auth is running */}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            UI Navigation Preview (Offline Mode)
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Explore any role dashboard layout before starting the Spring Boot backend:
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handlePreview(ROLES.ADMIN)}
              className="gov-btn-secondary py-2 text-xs"
            >
              Admin UI
            </button>
            <button
              type="button"
              onClick={() => handlePreview(ROLES.INSPECTOR)}
              className="gov-btn-secondary py-2 text-xs"
            >
              Inspector UI
            </button>
            <button
              type="button"
              onClick={() => handlePreview(ROLES.CONSUMER)}
              className="gov-btn-secondary py-2 text-xs"
            >
              Consumer UI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
