import { Link, Outlet } from 'react-router-dom';
import { Scale, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export function MetralensLogo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-sky to-brand-teal text-white shadow-sm">
        <Scale className="h-5 w-5" />
      </div>
      <div>
        <span className={`block text-base font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
          METRALENS
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-wider ${light ? 'text-slate-400' : 'text-slate-500'}`}>
          Legal Metrology • SIH26034
        </span>
      </div>
    </div>
  );
}

export default function PublicLayout() {
  const { user } = useAuth();
  const dashboardPath =
    user?.role === ROLES.ADMIN
      ? '/admin'
      : user?.role === ROLES.CONSUMER
      ? '/consumer'
      : '/inspector';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/">
            <MetralensLogo />
          </Link>
          <nav className="flex items-center gap-3 sm:gap-5">
            <Link to="/#capabilities" className="hidden text-sm font-medium text-slate-600 hover:text-brand-blue sm:inline">
              Capabilities
            </Link>
            <Link to="/#workflow" className="hidden text-sm font-medium text-slate-600 hover:text-brand-blue sm:inline">
              Workflow
            </Link>
            {user ? (
              <Link to={dashboardPath} className="gov-btn-primary">
                <ShieldCheck className="h-4 w-4" />
                Open Portal
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-brand-blue">
                  Sign In
                </Link>
                <Link to="/register" className="gov-btn-primary">
                  Register
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
