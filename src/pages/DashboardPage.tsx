import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  Loader2,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import { MALE_AVATAR_LIST, MALE_MEDIA } from '../config/constants.ts';
import { BUILTIN_TEMPLATES, templateToLandingPage } from '../data/templates.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import type { LandingPageData, SubscriptionRecord } from '../types/index.ts';
import { formatDate, formatNumber, safeUrl } from '../utils/sanitize.ts';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout.tsx';
import { SetupBanner } from '../components/SetupBanner.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface DashboardPageProps {
  navigate: (to: string) => void;
  onOpenInEditor: (page: LandingPageData) => void;
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

type TabId = 'overview' | 'projects' | 'templates' | 'settings' | 'subscription';

export function DashboardPage({ navigate, onOpenInEditor, onNotify }: DashboardPageProps) {
  const { user, status, updateUser, siteSettings } = useAuth();
  const [tab, setTab] = useState<TabId>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ totalPages: 0, publishedPages: 0, draftPages: 0, totalViews: 0 });
  const [pages, setPages] = useState<LandingPageData[]>([]);
  const [quota, setQuota] = useState<{ used: number; limit: number; plan: string; subscription: SubscriptionRecord | null }>({
    used: 0,
    limit: 3,
    plan: user?.plan || 'free',
    subscription: null,
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyPageId, setBusyPageId] = useState<string | null>(null);

  // Account settings form
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileCompany, setProfileCompany] = useState(user?.company || '');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatarUrl || MALE_MEDIA.avatarTariq);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user || !status?.sheetsConfigured) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getDashboard();
      setStats(data.stats);
      setPages(data.pages);
      setQuota(data.quota);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load dashboard data from Google Sheets.');
    } finally {
      setLoading(false);
    }
  }, [user, status?.sheetsConfigured]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileCompany(user.company);
      setProfileAvatar(user.avatarUrl || MALE_MEDIA.avatarTariq);
    }
  }, [user]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pages.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pages, search, statusFilter]);

  const handleDuplicate = async (id: string) => {
    setBusyPageId(id);
    try {
      const copy = await api.duplicatePage(id);
      setPages((prev) => [copy, ...prev]);
      setStats((s) => ({ ...s, totalPages: s.totalPages + 1, draftPages: s.draftPages + 1 }));
      onNotify('success', `Duplicated "${copy.title}".`);
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not duplicate page.');
    } finally {
      setBusyPageId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyPageId(id);
    try {
      await api.deletePage(id);
      setPages((prev) => {
        const target = prev.find((p) => p.id === id);
        setStats((s) => ({
          ...s,
          totalPages: Math.max(0, s.totalPages - 1),
          publishedPages: target?.status === 'published' ? Math.max(0, s.publishedPages - 1) : s.publishedPages,
          draftPages: target?.status !== 'published' ? Math.max(0, s.draftPages - 1) : s.draftPages,
        }));
        return prev.filter((p) => p.id !== id);
      });
      setConfirmDeleteId(null);
      onNotify('success', 'Landing page deleted from Google Sheets.');
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not delete page.');
    } finally {
      setBusyPageId(null);
    }
  };

  const handleTogglePublish = async (page: LandingPageData) => {
    if (!page.id) return;
    setBusyPageId(page.id);
    try {
      const nextAction = page.status === 'published' ? 'unpublish' : 'publish';
      const updated = await api.publishPage(page.id, nextAction, page.slug);
      setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setStats((s) => ({
        ...s,
        publishedPages: nextAction === 'publish' ? s.publishedPages + 1 : Math.max(0, s.publishedPages - 1),
        draftPages: nextAction === 'publish' ? Math.max(0, s.draftPages - 1) : s.draftPages + 1,
      }));
      onNotify('success', nextAction === 'publish' ? 'Landing page published.' : 'Moved back to draft.');
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not update publish status.');
    } finally {
      setBusyPageId(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      onNotify('error', 'Name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        name: profileName.trim(),
        company: profileCompany.trim(),
        avatarUrl: profileAvatar,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      updateUser(res.user);
      setCurrentPassword('');
      setNewPassword('');
      onNotify('success', 'Account settings updated in Google Sheets.');
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!status?.sheetsConfigured) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-14 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-navy-900">User Dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">
              Dashboard counts, projects, and subscriptions are loaded directly from Google Sheets. No placeholder records are displayed.
            </p>
          </div>
          <SetupBanner onOpenSetup={() => navigate('/setup')} />
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-700">
              While setting up Google Sheets, you can generate pages with AI, edit templates locally, and export HTML/CSS/JS ZIP bundles.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => navigate('/generator')} className="px-4 py-2 text-xs font-semibold rounded-md brand-gradient text-white">
                Open AI Generator
              </button>
              <button type="button" onClick={() => navigate('/editor')} className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-800">
                Open Live Editor
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-16 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <h1 className="font-display text-xl font-bold text-navy-900">Sign in to view your dashboard</h1>
          <p className="text-sm text-slate-600">Access your saved landing pages, publish links, and AI usage quota.</p>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="px-5 py-2.5 text-sm font-semibold rounded-md brand-gradient text-white"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'projects', label: 'My Projects', icon: <FolderKanban className="w-4 h-4" />, badge: stats.totalPages },
    { id: 'templates', label: 'My Templates', icon: <LayoutTemplate className="w-4 h-4" /> },
    { id: 'subscription', label: 'Subscription', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'settings', label: 'Account Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const tabTitles: Record<TabId, string> = {
    overview: 'Dashboard / Overview',
    projects: 'Dashboard / My Projects',
    templates: 'Dashboard / My Templates',
    subscription: 'Dashboard / Subscription Details',
    settings: 'Dashboard / Account Settings',
  };

  const currentPlanObj = siteSettings.plans.find((p) => p.id === quota.plan) || siteSettings.plans[0];

  return (
    <WorkspaceLayout
      title="Workspace"
      subtitle={tabTitles[tab]}
      items={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as TabId)}
      navigate={navigate}
      headerAction={
        <button
          type="button"
          onClick={() => navigate('/generator')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md brand-gradient brand-gradient-hover text-white whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Landing Page</span>
        </button>
      }
    >
      {error && (
        <div role="alert" className="mb-6 flex items-start gap-2.5 p-4 rounded-lg border border-red-200 bg-red-50 text-red-900 text-sm">
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-navy-900">Welcome back, {user.name}</h1>
              <p className="text-sm text-slate-600 mt-0.5">Live metrics loaded from your Google Sheets workspace.</p>
            </div>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            >
              Refresh Data
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs text-slate-500">Total landing pages</p>
              <p className="font-display text-3xl font-bold text-navy-900 mt-2 tabular-nums">
                {loading ? '—' : formatNumber(stats.totalPages)}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs text-slate-500">Published pages</p>
              <p className="font-display text-3xl font-bold text-emerald-700 mt-2 tabular-nums">
                {loading ? '—' : formatNumber(stats.publishedPages)}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs text-slate-500">Draft pages</p>
              <p className="font-display text-3xl font-bold text-slate-800 mt-2 tabular-nums">
                {loading ? '—' : formatNumber(stats.draftPages)}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs text-slate-500">Total visitors (/p/:slug)</p>
              <p className="font-display text-3xl font-bold text-navy-900 mt-2 tabular-nums">
                {loading ? '—' : stats.publishedPages > 0 ? formatNumber(stats.totalViews) : '—'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {stats.publishedPages > 0 ? 'Logged to Analytics sheet' : 'Publish a page to track visits'}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-sm font-semibold text-navy-900">
                Monthly AI generation quota ({currentPlanObj.name} plan)
              </p>
              <p className="text-xs font-mono tabular-nums text-slate-600">
                {quota.used} / {quota.limit} used
              </p>
            </div>
            <progress
              value={Math.min(quota.used, Math.max(1, quota.limit))}
              max={Math.max(1, quota.limit)}
              aria-label="Monthly AI generation quota"
              className="block w-full h-2 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:bg-blue-600 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-blue-600"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">Recent projects</h2>
              <button type="button" onClick={() => setTab('projects')} className="text-xs font-semibold text-blue-700 hover:underline">
                View all
              </button>
            </div>
            {loading ? (
              <div className="p-10 flex items-center justify-center text-slate-500 gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading projects…</span>
              </div>
            ) : pages.length === 0 ? (
              <div className="p-10 text-center">
                <FileText className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="font-display text-base font-bold text-navy-900">No landing pages yet</p>
                <p className="text-sm text-slate-600 mt-1">Generate a page with AI or customize one of the 16 templates.</p>
                <div className="mt-4 flex justify-center gap-2">
                  <button type="button" onClick={() => navigate('/generator')} className="px-4 py-2 text-xs font-semibold rounded-md brand-gradient text-white">
                    Generate with AI
                  </button>
                  <button type="button" onClick={() => navigate('/templates')} className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-800">
                    Browse Templates
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {pages.slice(0, 5).map((p) => (
                  <div key={p.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-navy-900 truncate">{p.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {p.category.replace(' Landing Pages', '')} · {p.status === 'published' ? 'Published' : 'Draft'} · Updated {formatDate(p.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.status === 'published' && p.publishedUrl && (
                        <a href={safeUrl(p.publishedUrl, '#')} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 text-xs font-medium rounded border border-slate-300 text-slate-700 hover:bg-white inline-flex items-center gap-1">
                          <span>Live</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenInEditor(p)}
                        className="px-3 py-1.5 text-xs font-semibold rounded bg-navy-900 text-white hover:bg-navy-800"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects…"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              />
            </div>
            <div className="inline-flex p-1 bg-slate-200/70 rounded-lg self-start">
              {(['all', 'published', 'draft'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize ${
                    statusFilter === st ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Page</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Views</th>
                  <th className="py-3 px-4 font-semibold">Updated</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                      No matching landing pages found.
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-navy-900">{p.title}</p>
                        <p className="text-xs font-mono text-slate-500">/p/{p.slug}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{p.category.replace(' Landing Pages', '')}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span className={p.status === 'published' ? 'text-emerald-700' : 'text-slate-600'}>
                          {p.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-right font-mono tabular-nums text-slate-700">
                        {formatNumber(p.viewCount)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">{formatDate(p.updatedAt)}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => onOpenInEditor(p)} aria-label="Edit" title="Edit" className="p-1.5 rounded border border-slate-200 hover:bg-white">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" disabled={busyPageId === p.id} onClick={() => void handleTogglePublish(p)} className="px-2.5 py-1 text-xs font-semibold rounded border border-slate-200 hover:bg-white">
                            {p.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button type="button" disabled={busyPageId === p.id} onClick={() => p.id && void handleDuplicate(p.id)} aria-label="Duplicate" title="Duplicate" className="p-1.5 rounded border border-slate-200 hover:bg-white">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === p.id ? (
                            <button type="button" onClick={() => p.id && void handleDelete(p.id)} className="px-2.5 py-1 text-xs font-semibold rounded bg-red-600 text-white">
                              Confirm
                            </button>
                          ) : (
                            <button type="button" onClick={() => setConfirmDeleteId(p.id || null)} aria-label="Delete" title="Delete" className="p-1.5 rounded border border-slate-200 text-red-600 hover:bg-red-50">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-xl font-bold text-navy-900">Quick-start templates</h1>
            <button type="button" onClick={() => navigate('/templates')} className="text-xs font-semibold text-blue-700 hover:underline">
              Open full gallery
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUILTIN_TEMPLATES.slice(0, 6).map((tpl) => (
              <div key={tpl.id} className="p-5 bg-white border border-slate-200 rounded-xl flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">{tpl.category.replace(' Landing Pages', '')} · {tpl.tier}</p>
                  <h2 className="font-display text-base font-bold text-navy-900 mt-1">{tpl.name}</h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenInEditor(templateToLandingPage(tpl))}
                  className="self-start px-3.5 py-1.5 text-xs font-semibold rounded bg-navy-900 text-white hover:bg-navy-800"
                >
                  Use Template
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'subscription' && (
        <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500">Current plan</p>
            <h1 className="font-display text-2xl font-bold text-navy-900 mt-0.5">
              {currentPlanObj.name} — ${currentPlanObj.monthlyPrice} / month
            </h1>
            <p className="text-sm text-slate-600 mt-1">{currentPlanObj.description}</p>
          </div>
          <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-sm">
            <div>
              <dt className="text-xs text-slate-500">AI generations this month</dt>
              <dd className="font-semibold tabular-nums mt-0.5">{quota.used} / {quota.limit}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Billing status</dt>
              <dd className="font-semibold capitalize mt-0.5">{quota.subscription?.status || 'active'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment provider</dt>
              <dd className="font-semibold mt-0.5">{quota.subscription?.provider || 'Not connected'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Project capacity</dt>
              <dd className="font-semibold tabular-nums mt-0.5">{currentPlanObj.maxProjects} saved pages</dd>
            </div>
          </dl>
          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
            <button type="button" onClick={() => navigate('/pricing')} className="px-4 py-2 text-xs font-semibold rounded-md brand-gradient text-white">
              Compare Plans
            </button>
            <button type="button" onClick={() => navigate('/contact')} className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-800">
              Request Plan Upgrade
            </button>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={(e) => void handleSaveProfile(e)} className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h1 className="font-display text-xl font-bold text-navy-900">Account settings</h1>
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">Profile portrait</p>
            <div className="flex items-center gap-3">
              {MALE_AVATAR_LIST.map((av, idx) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setProfileAvatar(av)}
                  aria-label={`Choose portrait ${idx + 1}`}
                  className={`w-12 h-12 rounded-full overflow-hidden border-2 ${profileAvatar === av ? 'border-blue-600' : 'border-slate-200'}`}
                >
                  <SafeImage src={av} alt="Male profile avatar" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
            <input id="prof-name" type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="prof-company" className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
            <input id="prof-company" type="text" value={profileCompany} onChange={(e) => setProfileCompany(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-slate-700">Change password (optional)</p>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 8 characters)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <button type="submit" disabled={savingProfile} className="px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50">
            {savingProfile ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      )}
    </WorkspaceLayout>
  );
}
