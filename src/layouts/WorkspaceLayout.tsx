import { useState } from 'react';
import type { ReactNode } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { MALE_MEDIA } from '../config/constants.ts';
import { SafeImage } from '../components/SafeImage.tsx';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

interface WorkspaceLayoutProps {
  title: string;
  subtitle: string;
  items: WorkspaceNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  navigate: (to: string) => void;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function WorkspaceLayout({
  title,
  subtitle,
  items,
  activeId,
  onSelect,
  navigate,
  headerAction,
  children,
}: WorkspaceLayoutProps) {
  const { user, logout, siteSettings } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200 border-r border-navy-800">
      <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap"
        >
          {siteSettings.site_name}
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label={title}>
        <p className="px-3 pb-2 text-xs font-medium text-slate-400">{title}</p>
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-navy-850'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0 opacity-85">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span className="text-xs font-mono tabular-nums text-slate-300">{item.badge}</span>
              )}
            </button>
          );
        })}

        <div className="pt-5 mt-5 border-t border-navy-800 space-y-1">
          <p className="px-3 pb-2 text-xs font-medium text-slate-400">Shortcuts</p>
          <button
            type="button"
            onClick={() => navigate('/generator')}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-400 hover:text-white hover:bg-navy-850 transition-colors"
          >
            AI Generator
          </button>
          <button
            type="button"
            onClick={() => navigate('/templates')}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-400 hover:text-white hover:bg-navy-850 transition-colors"
          >
            Template Library
          </button>
          <button
            type="button"
            onClick={() => navigate('/editor')}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-400 hover:text-white hover:bg-navy-850 transition-colors"
          >
            Live Editor
          </button>
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate(title === 'Admin Console' ? '/dashboard' : '/admin')}
              className="w-full text-left px-3 py-2 rounded-md text-sm text-blue-300 hover:text-white hover:bg-navy-850 transition-colors"
            >
              {title === 'Admin Console' ? 'Switch to User Dashboard' : 'Open Admin Console'}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/setup')}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-400 hover:text-white hover:bg-navy-850 transition-colors"
          >
            Setup Guide
          </button>
        </div>
      </nav>

      {user && (
        <div className="p-4 border-t border-navy-800 shrink-0">
          <div className="flex items-center gap-3">
            <SafeImage
              src={user.avatarUrl || MALE_MEDIA.avatarTariq}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-navy-700"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">
                {user.role} · {user.plan}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              title="Sign out"
              className="p-2 text-slate-400 hover:text-white rounded-md hover:bg-navy-800"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="flex-1 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-display font-semibold text-navy-900 truncate">{subtitle}</p>
            </div>
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
