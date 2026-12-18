import { useState } from 'react';
import type { ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';

interface PublicLayoutProps {
  pathname: string;
  navigate: (to: string) => void;
  children: ReactNode;
}

export function PublicLayout({ pathname, navigate, children }: PublicLayoutProps) {
  const { user, siteSettings } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user
    ? [
        { label: 'Templates', to: '/templates' },
        { label: 'Generator', to: '/generator' },
        { label: 'Pricing', to: '/pricing' },
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Setup', to: '/setup' },
      ]
    : [
        { label: 'Templates', to: '/templates' },
        { label: 'Generator', to: '/generator' },
        { label: 'Pricing', to: '/pricing' },
        { label: 'Setup', to: '/setup' },
        { label: 'Sign In', to: '/auth' },
      ];

  const handleNav = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {siteSettings.announcement_text && (
        <div className="bg-navy-900 text-slate-200 text-xs text-center px-4 py-2 border-b border-navy-800">
          {siteSettings.announcement_text}
        </div>
      )}

      {/* Strict 1-row, 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 glass-light border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-navy-900 whitespace-nowrap shrink-0"
          >
            {siteSettings.site_name === 'Pageframe' ? (
              <>
                Page<span className="brand-gradient-text">frame</span>
              </>
            ) : (
              siteSettings.site_name
            )}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const active = pathname === item.to;
              return (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.to);
                  }}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-navy-900 hover:underline underline-offset-4 ${
                    active ? 'text-navy-900 font-semibold' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu toggle on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(user ? '/generator' : '/auth?mode=register')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-md brand-gradient brand-gradient-hover transition-opacity whitespace-nowrap shrink-0"
            >
              {user ? 'New Page' : 'Start Free'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleNav(item.to)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                    pathname === item.to ? 'bg-slate-100 text-navy-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav('/editor')}
                className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Live Editor
              </button>
              <button
                type="button"
                onClick={() => handleNav('/contact')}
                className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Contact
              </button>
              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Admin Panel
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-navy-900 text-slate-300 border-t border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-navy-800">
            <div className="md:col-span-4 space-y-3">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/');
                }}
                className="font-display text-xl font-extrabold tracking-tight text-white inline-block"
              >
                {siteSettings.site_name}
              </a>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                AI-powered landing page builder with live visual editing, responsive templates, clean HTML/CSS/JS export, and a Google Sheets backend.
              </p>
              <p className="text-xs text-slate-500">
                Support: {siteSettings.support_email || 'support@pageframe.example'}
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-display font-semibold text-white">Product</p>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => handleNav('/generator')} className="hover:text-white transition-colors">AI Generator</button></li>
                <li><button type="button" onClick={() => handleNav('/templates')} className="hover:text-white transition-colors">Templates</button></li>
                <li><button type="button" onClick={() => handleNav('/editor')} className="hover:text-white transition-colors">Live Editor</button></li>
                <li><button type="button" onClick={() => handleNav('/pricing')} className="hover:text-white transition-colors">Pricing</button></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-display font-semibold text-white">Workspace</p>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => handleNav('/dashboard')} className="hover:text-white transition-colors">User Dashboard</button></li>
                <li><button type="button" onClick={() => handleNav('/admin')} className="hover:text-white transition-colors">Admin Console</button></li>
                <li><button type="button" onClick={() => handleNav('/auth')} className="hover:text-white transition-colors">Sign In / Register</button></li>
                <li><button type="button" onClick={() => handleNav('/setup')} className="hover:text-white transition-colors">Setup & Apps Script Docs</button></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-display font-semibold text-white">Company & Legal</p>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => handleNav('/contact')} className="hover:text-white transition-colors">Contact Us</button></li>
                <li><button type="button" onClick={() => handleNav('/privacy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
                <li><button type="button" onClick={() => handleNav('/terms')} className="hover:text-white transition-colors">Terms of Service</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {siteSettings.site_name}. All rights reserved.</p>
            <p>Export-ready semantic HTML5, CSS3, and JavaScript.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
