import { AlertTriangle, Info, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoadingState({ message = 'Loading METRALENS records...' }) {
  return (
    <div className="gov-card flex flex-col items-center justify-center gap-3 p-10 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-brand-sky" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="gov-card flex flex-col items-center justify-center gap-3 p-10 text-center">
      {Icon && (
        <div className="rounded-full bg-slate-100 p-3 text-slate-500">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="max-w-md text-sm text-slate-500">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="gov-btn-primary mt-1">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="gov-btn-primary mt-1">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function BackendStatusBanner({ error, onRetry }) {
  const { isPreview } = useAuth();

  if (!error && !isPreview) return null;

  return (
    <div className="space-y-3">
      {isPreview && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-brand-sky" />
            <span>
              <strong>UI Preview Session:</strong> Exploring frontend navigation without an active JWT login. Connect the Spring Boot backend (Phase 3/4) for persisted MySQL data.
            </span>
          </div>
          <Link to="/login" className="font-semibold text-brand-blue underline">
            Sign in with Backend
          </Link>
        </div>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
