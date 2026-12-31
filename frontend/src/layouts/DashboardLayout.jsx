import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  Upload,
  FileSearch,
  ClipboardCheck,
  ShieldAlert,
  History,
  FileText,
  BookOpenCheck,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';
import { MetralensLogo } from './PublicLayout';

function getNavSections(role) {
  if (role === ROLES.ADMIN) {
    return [
      {
        heading: 'Administration',
        items: [
          { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, end: true },
          { to: '/admin/rules', label: 'Rule Management', icon: BookOpenCheck },
          { to: '/admin/users', label: 'User Management', icon: Users },
        ],
      },
      {
        heading: 'Inspection Oversight',
        items: [
          { to: '/inspector/history', label: 'All Inspections', icon: History },
          { to: '/inspector/compliance', label: 'Compliance Review', icon: ShieldAlert },
          { to: '/inspector/reports', label: 'PDF Reports', icon: FileText },
        ],
      },
      {
        heading: 'Account',
        items: [{ to: '/settings', label: 'Profile & Settings', icon: Settings }],
      },
    ];
  }

  if (role === ROLES.CONSUMER) {
    return [
      {
        heading: 'Consumer Portal',
        items: [{ to: '/consumer', label: 'Product Scanner & Guide', icon: ShoppingBag, end: true }],
      },
      {
        heading: 'Account',
        items: [{ to: '/settings', label: 'Profile & Settings', icon: Settings }],
      },
    ];
  }

  return [
    {
      heading: 'Inspection Workspace',
      items: [
        { to: '/inspector', label: 'Inspector Dashboard', icon: LayoutDashboard, end: true },
        { to: '/inspector/scan', label: 'New Product Scan', icon: ScanLine },
        { to: '/inspector/upload', label: 'Image Upload', icon: Upload },
        { to: '/inspector/ocr', label: 'OCR Extraction', icon: FileSearch },
        { to: '/inspector/verify', label: 'Verify Declarations', icon: ClipboardCheck },
        { to: '/inspector/compliance', label: 'Compliance Results', icon: ShieldAlert },
      ],
    },
    {
      heading: 'Records & Reports',
      items: [
        { to: '/inspector/history', label: 'Inspection History', icon: History },
        { to: '/inspector/reports', label: 'PDF Report Preview', icon: FileText },
      ],
    },
    {
      heading: 'Account',
      items: [{ to: '/settings', label: 'Profile & Settings', icon: Settings }],
    },
  ];
}

export default function DashboardLayout() {
  const { user, logout, isPreview, enterPreviewSession } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sections = getNavSections(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <NavLink to="/" onClick={() => setSidebarOpen(false)}>
          <MetralensLogo light />
        </NavLink>
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.heading}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {section.heading}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-blue text-white shadow-sm'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {isPreview && (
        <div className="mx-3 mb-3 rounded-lg border border-slate-700 bg-navy-800 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Preview Role Switcher
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[ROLES.ADMIN, ROLES.INSPECTOR, ROLES.CONSUMER].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  enterPreviewSession(r);
                  navigate(r === ROLES.ADMIN ? '/admin' : r === ROLES.CONSUMER ? '/consumer' : '/inspector');
                }}
                className={`rounded px-1.5 py-1 text-[10px] font-semibold transition ${
                  user?.role === r
                    ? 'bg-brand-teal text-white'
                    : 'bg-navy-900 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-800 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-teal/20 text-xs font-bold text-teal-300">
            {(user?.fullName || 'ML').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName || 'User'}</p>
            <p className="truncate text-xs text-slate-400">{user?.email || 'Not signed in'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-navy-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Legal Metrology (Packaged Commodities) Rules, 2011
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-brand-blue">
              Role: {user?.role || 'GUEST'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
