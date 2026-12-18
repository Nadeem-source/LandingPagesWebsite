import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  CreditCard,
  Database,
  Download,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  Loader2,
  Mail,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { DEFAULT_PRICING_PLANS, PAGE_CATEGORIES, SCENE_ARTWORK_OPTIONS } from '../config/constants.ts';
import { BUILTIN_TEMPLATES } from '../data/templates.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import type {
  AdminOverviewStats,
  AIUsageRecord,
  EnquiryRecord,
  LandingPageData,
  LayoutVariant,
  PageCategory,
  PricingPlan,
  SceneArtworkId,
  SubscriptionRecord,
  TemplateItem,
  UserProfile,
} from '../types/index.ts';
import { downloadTextFile, formatDate, formatNumber, toCsv } from '../utils/sanitize.ts';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout.tsx';
import { SetupBanner } from '../components/SetupBanner.tsx';

interface AdminPageProps {
  navigate: (to: string) => void;
  onOpenInEditor: (page: LandingPageData) => void;
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

type AdminTab = 'overview' | 'users' | 'templates' | 'pages' | 'subscriptions' | 'enquiries' | 'ai-usage' | 'settings';

export function AdminPage({ navigate, onOpenInEditor, onNotify }: AdminPageProps) {
  const { user, status, refreshStatus } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [pages, setPages] = useState<LandingPageData[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [aiUsage, setAiUsage] = useState<AIUsageRecord[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [plans, setPlans] = useState<PricingPlan[]>(DEFAULT_PRICING_PLANS);

  // Template create/edit form
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState<PageCategory>(PAGE_CATEGORIES[0]);
  const [tplDesc, setTplDesc] = useState('');
  const [tplTier, setTplTier] = useState<'free' | 'premium'>('free');
  const [tplFeatured, setTplFeatured] = useState(false);
  const [tplLayout, setTplLayout] = useState<LayoutVariant>('split-right');
  const [tplScene, setTplScene] = useState<SceneArtworkId>('saas');
  const [tplBaseId, setTplBaseId] = useState<string>(BUILTIN_TEMPLATES[0].id);
  const [savingTpl, setSavingTpl] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPlans, setSavingPlans] = useState(false);
  const [initBusy, setInitBusy] = useState(false);

  const loadTab = useCallback(async (target: AdminTab) => {
    if (!user || user.role !== 'admin' || !status?.sheetsConfigured) return;
    setLoading(true);
    setError('');
    try {
      if (target === 'overview') {
        const res = await api.adminOverview();
        setStats(res.stats);
      } else if (target === 'users') {
        setUsers(await api.adminListUsers(userSearch.trim() || undefined));
      } else if (target === 'templates') {
        setTemplates(await api.adminListTemplates());
      } else if (target === 'pages') {
        setPages(await api.adminListPages());
      } else if (target === 'subscriptions') {
        const [subs, cfg] = await Promise.all([api.adminListSubscriptions(), api.adminGetSettings()]);
        setSubscriptions(subs);
        if (cfg.plans?.length) setPlans(cfg.plans);
      } else if (target === 'enquiries') {
        setEnquiries(await api.adminListEnquiries());
      } else if (target === 'ai-usage') {
        setAiUsage(await api.adminListAiUsage());
      } else if (target === 'settings') {
        const cfg = await api.adminGetSettings();
        setSettings(cfg.settings || {});
        if (cfg.plans?.length) setPlans(cfg.plans);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load administrator data.');
    } finally {
      setLoading(false);
    }
  }, [user, status?.sheetsConfigured, userSearch]);

  useEffect(() => {
    void loadTab(tab);
  }, [tab, loadTab]);

  if (!status?.sheetsConfigured) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-14 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-navy-900">Admin Console</h1>
            <p className="text-sm text-slate-600 mt-1">
              Administrator endpoints verify your session and role on the server against Google Sheets. Connect the backend first.
            </p>
          </div>
          <SetupBanner onOpenSetup={() => navigate('/setup')} />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-16 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <h1 className="font-display text-xl font-bold text-navy-900">Administrator sign-in required</h1>
          <p className="text-sm text-slate-600">Sign in with an administrator account to open the console.</p>
          <button type="button" onClick={() => navigate('/auth')} className="px-5 py-2.5 text-sm font-semibold rounded-md brand-gradient text-white">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-16 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-red-200 rounded-xl p-8 space-y-4">
          <ShieldAlert className="w-8 h-8 text-red-600 mx-auto" />
          <h1 className="font-display text-xl font-bold text-navy-900">Access denied</h1>
          <p className="text-sm text-slate-600">Your account does not have administrator privileges.</p>
          <button type="button" onClick={() => navigate('/dashboard')} className="px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const resetTemplateForm = () => {
    setEditingTplId(null);
    setTplName('');
    setTplCategory(PAGE_CATEGORIES[0]);
    setTplDesc('');
    setTplTier('free');
    setTplFeatured(false);
    setTplLayout('split-right');
    setTplScene('saas');
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) {
      onNotify('error', 'Template name is required.');
      return;
    }
    setSavingTpl(true);
    try {
      if (editingTplId) {
        const updated = await api.adminUpdateTemplate(editingTplId, {
          name: tplName.trim(),
          category: tplCategory,
          description: tplDesc.trim(),
          tier: tplTier,
          featured: tplFeatured,
          layoutVariant: tplLayout,
          previewScene: tplScene,
        });
        setTemplates((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        onNotify('success', 'Template updated in Google Sheets.');
      } else {
        const base = BUILTIN_TEMPLATES.find((b) => b.id === tplBaseId) || BUILTIN_TEMPLATES[0];
        const created = await api.adminCreateTemplate({
          name: tplName.trim(),
          category: tplCategory,
          description: tplDesc.trim() || base.description,
          tier: tplTier,
          featured: tplFeatured,
          layoutVariant: tplLayout,
          previewScene: tplScene,
          theme: base.theme,
          seo: base.seo,
          sections: base.sections,
        });
        setTemplates((prev) => [created, ...prev]);
        onNotify('success', 'Template added to the Google Sheets Templates tab.');
      }
      resetTemplateForm();
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not save template.');
    } finally {
      setSavingTpl(false);
    }
  };

  const handleExportReport = (kind: 'users' | 'pages' | 'ai' | 'enquiries' | 'subscriptions') => {
    if (kind === 'users') {
      downloadTextFile(
        'pageframe-users.csv',
        toCsv(['id', 'name', 'email', 'company', 'role', 'status', 'plan', 'createdAt'], users as unknown as Array<Record<string, unknown>>),
        'text/csv;charset=utf-8'
      );
    } else if (kind === 'pages') {
      downloadTextFile(
        'pageframe-pages.csv',
        toCsv(['id', 'userId', 'title', 'slug', 'category', 'status', 'viewCount', 'publishedUrl', 'updatedAt'], pages as unknown as Array<Record<string, unknown>>),
        'text/csv;charset=utf-8'
      );
    } else if (kind === 'ai') {
      downloadTextFile(
        'pageframe-ai-usage.csv',
        toCsv(['id', 'userEmail', 'action', 'model', 'category', 'durationMs', 'status', 'createdAt'], aiUsage as unknown as Array<Record<string, unknown>>),
        'text/csv;charset=utf-8'
      );
    } else if (kind === 'enquiries') {
      downloadTextFile(
        'pageframe-enquiries.csv',
        toCsv(['id', 'type', 'name', 'email', 'company', 'subject', 'message', 'status', 'createdAt'], enquiries as unknown as Array<Record<string, unknown>>),
        'text/csv;charset=utf-8'
      );
    } else {
      downloadTextFile(
        'pageframe-subscriptions.csv',
        toCsv(['id', 'userEmail', 'plan', 'status', 'provider', 'aiUsed', 'aiLimit', 'updatedAt'], subscriptions as unknown as Array<Record<string, unknown>>),
        'text/csv;charset=utf-8'
      );
    }
    onNotify('success', `Exported ${kind} report CSV.`);
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'templates', label: 'Templates', icon: <LayoutTemplate className="w-4 h-4" /> },
    { id: 'pages', label: 'Landing Pages', icon: <FileText className="w-4 h-4" /> },
    { id: 'subscriptions', label: 'Subscriptions & Plans', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Enquiries', icon: <Mail className="w-4 h-4" />, badge: stats?.openEnquiries },
    { id: 'ai-usage', label: 'AI Usage', icon: <Activity className="w-4 h-4" /> },
    { id: 'settings', label: 'Site Content', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <WorkspaceLayout
      title="Admin Console"
      subtitle={`Admin / ${navItems.find((n) => n.id === tab)?.label || 'Overview'}`}
      items={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as AdminTab)}
      navigate={navigate}
      headerAction={
        <button
          type="button"
          onClick={() => void loadTab(tab)}
          className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
        >
          Refresh
        </button>
      }
    >
      {error && (
        <div role="alert" className="mb-5 flex items-start gap-2 p-4 rounded-lg border border-red-200 bg-red-50 text-red-900 text-sm">
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-navy-900">Platform overview</h1>
              <p className="text-sm text-slate-600">Live aggregates read from all 10 Google Sheets tabs.</p>
            </div>
            <button
              type="button"
              disabled={initBusy}
              onClick={async () => {
                setInitBusy(true);
                try {
                  await api.adminInitDatabase();
                  onNotify('success', 'Verified and initialized all 10 Google Sheets tabs.');
                  void loadTab('overview');
                } catch (err) {
                  onNotify('error', err instanceof ApiError ? err.message : 'Initialization failed.');
                } finally {
                  setInitBusy(false);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{initBusy ? 'Verifying…' : 'Verify / Initialize 10 Sheets'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Total users', stats?.totalUsers],
              ['Active users', stats?.activeUsers],
              ['Total pages', stats?.totalPages],
              ['Published pages', stats?.publishedPages],
              ['Custom templates', stats?.customTemplates],
              ['AI generation calls', stats?.totalAiCalls],
              ['Open enquiries', stats?.openEnquiries],
              ['Published pageviews', stats?.totalViews],
            ].map(([label, val]) => (
              <div key={String(label)} className="p-5 rounded-xl bg-white border border-slate-200">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="font-display text-3xl font-bold text-navy-900 mt-2 tabular-nums">
                  {loading ? '—' : formatNumber(val as number | undefined)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email…"
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white w-64"
              />
              <button type="button" onClick={() => void loadTab('users')} className="px-3 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white">
                Search
              </button>
            </div>
            <button type="button" onClick={() => handleExportReport('users')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white">
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Joined</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        disabled={u.id === user.id}
                        onChange={async (e) => {
                          try {
                            const upd = await api.adminUpdateUser(u.id, { role: e.target.value });
                            setUsers((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
                            onNotify('success', `Updated role for ${u.email}.`);
                          } catch (err) {
                            onNotify('error', err instanceof ApiError ? err.message : 'Update failed.');
                          }
                        }}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white disabled:opacity-50"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.plan}
                        onChange={async (e) => {
                          try {
                            const upd = await api.adminUpdateUser(u.id, { plan: e.target.value });
                            setUsers((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
                            onNotify('success', `Assigned ${e.target.value} plan to ${u.email}.`);
                          } catch (err) {
                            onNotify('error', err instanceof ApiError ? err.message : 'Update failed.');
                          }
                        }}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="free">free</option>
                        <option value="pro">pro</option>
                        <option value="business">business</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span className={u.status === 'active' ? 'text-emerald-700' : 'text-red-700'}>{u.status}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      {u.id !== user.id && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const upd = await api.adminUpdateUser(u.id, { status: u.status === 'active' ? 'suspended' : 'active' });
                                setUsers((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
                                onNotify('success', `User ${upd.status}.`);
                              } catch (err) {
                                onNotify('error', err instanceof ApiError ? err.message : 'Action failed.');
                              }
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded border border-slate-300 hover:bg-slate-50"
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await api.adminDeleteUser(u.id);
                                setUsers((prev) => prev.filter((x) => x.id !== u.id));
                                onNotify('success', 'User deleted.');
                              } catch (err) {
                                onNotify('error', err instanceof ApiError ? err.message : 'Delete failed.');
                              }
                            }}
                            className="p-1.5 rounded border border-slate-200 text-red-600 hover:bg-red-50"
                            aria-label={`Delete ${u.email}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={(e) => void handleSaveTemplate(e)} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 text-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">
                {editingTplId ? 'Edit custom template' : 'Add custom template'}
              </h2>
              {editingTplId && (
                <button type="button" onClick={resetTemplateForm} className="text-xs text-slate-500 hover:underline">
                  Cancel edit
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Template name</label>
              <input type="text" required value={tplName} onChange={(e) => setTplName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select value={tplCategory} onChange={(e) => setTplCategory(e.target.value as PageCategory)} className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white">
                {PAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea rows={2} value={tplDesc} onChange={(e) => setTplDesc(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tier</label>
                <select value={tplTier} onChange={(e) => setTplTier(e.target.value as 'free' | 'premium')} className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white">
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Layout</label>
                <select value={tplLayout} onChange={(e) => setTplLayout(e.target.value as LayoutVariant)} className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white">
                  <option value="split-right">split-right</option>
                  <option value="split-left">split-left</option>
                  <option value="centered-dark">centered-dark</option>
                  <option value="editorial-minimal">editorial-minimal</option>
                  <option value="asymmetric-bento">asymmetric-bento</option>
                  <option value="bold-navy">bold-navy</option>
                </select>
              </div>
            </div>
            {!editingTplId && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Clone starter sections from</label>
                <select value={tplBaseId} onChange={(e) => setTplBaseId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white">
                  {BUILTIN_TEMPLATES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preview artwork</label>
              <select value={tplScene} onChange={(e) => setTplScene(e.target.value as SceneArtworkId)} className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white">
                {SCENE_ARTWORK_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={tplFeatured} onChange={(e) => setTplFeatured(e.target.checked)} />
              <span>Mark as featured template</span>
            </label>
            <button type="submit" disabled={savingTpl} className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50">
              <Plus className="w-3.5 h-3.5" />
              <span>{savingTpl ? 'Saving…' : editingTplId ? 'Save Template Changes' : 'Add Template'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-bold text-navy-900">
                Custom templates in Google Sheets ({templates.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Plus {BUILTIN_TEMPLATES.length} built-in starter templates shipped with the codebase.
              </p>
            </div>
            {templates.length === 0 ? (
              <p className="p-8 text-sm text-slate-500 text-center">No custom templates saved in the Templates sheet yet.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {templates.map((t) => (
                  <div key={t.id} className="px-5 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-navy-900 truncate">{t.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.category.replace(' Landing Pages', '')} · {t.tier} · {t.layoutVariant}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTplId(t.id);
                          setTplName(t.name);
                          setTplCategory(t.category);
                          setTplDesc(t.description);
                          setTplTier(t.tier);
                          setTplFeatured(t.featured);
                          setTplLayout(t.layoutVariant);
                          setTplScene(t.previewScene);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded border border-slate-300"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await api.adminDeleteTemplate(t.id);
                            setTemplates((prev) => prev.filter((x) => x.id !== t.id));
                            onNotify('success', 'Template deleted.');
                          } catch (err) {
                            onNotify('error', err instanceof ApiError ? err.message : 'Delete failed.');
                          }
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded border border-red-200 text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'pages' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => handleExportReport('pages')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white">
              <Download className="w-3.5 h-3.5" />
              <span>Export Pages CSV</span>
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Title</th>
                  <th className="py-3 px-4 font-semibold">Slug</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Views</th>
                  <th className="py-3 px-4 font-semibold">Updated</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {pages.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-semibold text-navy-900">{p.title}</td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-500">/p/{p.slug}</td>
                    <td className="py-3 px-4 text-xs font-semibold">{p.status}</td>
                    <td className="py-3 px-4 text-xs text-right font-mono tabular-nums">{formatNumber(p.viewCount)}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{formatDate(p.updatedAt)}</td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button type="button" onClick={() => onOpenInEditor(p)} className="px-2.5 py-1 text-xs font-semibold rounded border border-slate-300">Open</button>
                      {p.status === 'published' && p.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const upd = await api.adminUnpublishPage(p.id!);
                              setPages((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
                              onNotify('success', 'Page unpublished.');
                            } catch (err) {
                              onNotify('error', err instanceof ApiError ? err.message : 'Unpublish failed.');
                            }
                          }}
                          className="px-2.5 py-1 text-xs font-semibold rounded border border-amber-300 text-amber-900"
                        >
                          Unpublish
                        </button>
                      )}
                      {p.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await api.adminDeletePage(p.id!);
                              setPages((prev) => prev.filter((x) => x.id !== p.id));
                              onNotify('success', 'Page deleted.');
                            } catch (err) {
                              onNotify('error', err instanceof ApiError ? err.message : 'Delete failed.');
                            }
                          }}
                          className="px-2.5 py-1 text-xs font-semibold rounded border border-red-200 text-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'subscriptions' && (
        <div className="space-y-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">Manage pricing plans</h2>
              <button
                type="button"
                disabled={savingPlans}
                onClick={async () => {
                  setSavingPlans(true);
                  try {
                    await api.adminUpdatePlans(plans);
                    await refreshStatus();
                    onNotify('success', 'Pricing plans updated in AdminSettings.');
                  } catch (err) {
                    onNotify('error', err instanceof ApiError ? err.message : 'Failed to save plans.');
                  } finally {
                    setSavingPlans(false);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white disabled:opacity-50"
              >
                {savingPlans ? 'Saving…' : 'Save Plans'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {plans.map((pl, idx) => (
                <div key={pl.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2.5">
                  <p className="font-display text-sm font-bold text-navy-900">{pl.name}</p>
                  <label className="block">
                    <span className="text-slate-600">Monthly price (USD)</span>
                    <input
                      type="number"
                      min={0}
                      value={pl.monthlyPrice}
                      onChange={(e) => setPlans((prev) => prev.map((x, i) => (i === idx ? { ...x, monthlyPrice: Number(e.target.value) } : x)))}
                      className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Monthly AI generation limit</span>
                    <input
                      type="number"
                      min={1}
                      value={pl.aiLimit}
                      onChange={(e) => setPlans((prev) => prev.map((x, i) => (i === idx ? { ...x, aiLimit: Number(e.target.value) } : x)))}
                      className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-600">Max saved projects</span>
                    <input
                      type="number"
                      min={1}
                      value={pl.maxProjects}
                      onChange={(e) => setPlans((prev) => prev.map((x, i) => (i === idx ? { ...x, maxProjects: Number(e.target.value) } : x)))}
                      className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">User subscriptions ({subscriptions.length})</h2>
              <button type="button" onClick={() => handleExportReport('subscriptions')} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-slate-300">
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold">Provider</th>
                  <th className="py-3 px-4 font-semibold text-right">AI Used / Limit</th>
                  <th className="py-3 px-4 font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 text-xs text-navy-900 font-medium">{s.userEmail}</td>
                    <td className="py-3 px-4 text-xs capitalize">{s.plan}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{s.provider || 'none'}</td>
                    <td className="py-3 px-4 text-xs text-right font-mono tabular-nums">{s.aiUsed} / {s.aiLimit}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{formatDate(s.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => handleExportReport('enquiries')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white">
              <Download className="w-3.5 h-3.5" />
              <span>Export Enquiries CSV</span>
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {enquiries.length === 0 ? (
              <p className="p-8 text-sm text-slate-500 text-center">No enquiries or newsletter sign-ups recorded yet.</p>
            ) : (
              enquiries.map((enq) => (
                <div key={enq.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">
                      {enq.type} · {enq.status} · {formatDate(enq.createdAt)}
                    </p>
                    <p className="font-semibold text-sm text-navy-900">
                      {enq.name || enq.email} {enq.company ? `(${enq.company})` : ''} — {enq.email}
                    </p>
                    {enq.subject && <p className="text-xs font-medium text-slate-700">{enq.subject}</p>}
                    {enq.message && <p className="text-sm text-slate-600 mt-1">{enq.message}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const next = enq.status === 'resolved' ? 'new' : 'resolved';
                          const upd = await api.adminUpdateEnquiry(enq.id, next);
                          setEnquiries((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
                        } catch (err) {
                          onNotify('error', err instanceof ApiError ? err.message : 'Update failed.');
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300"
                    >
                      {enq.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.adminDeleteEnquiry(enq.id);
                          setEnquiries((prev) => prev.filter((x) => x.id !== enq.id));
                        } catch (err) {
                          onNotify('error', err instanceof ApiError ? err.message : 'Delete failed.');
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded border border-red-200 text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'ai-usage' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => handleExportReport('ai')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white">
              <Download className="w-3.5 h-3.5" />
              <span>Export AI Usage CSV</span>
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Model</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold text-right">Duration</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {aiUsage.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-slate-500 text-sm">No AI usage records yet.</td></tr>
                ) : (
                  aiUsage.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 px-4 text-xs text-navy-900">{row.userEmail}</td>
                      <td className="py-3 px-4 text-xs font-mono">{row.action}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{row.model}</td>
                      <td className="py-3 px-4 text-xs text-slate-500">{row.category.replace(' Landing Pages', '')}</td>
                      <td className="py-3 px-4 text-xs text-right font-mono tabular-nums">{row.durationMs} ms</td>
                      <td className="py-3 px-4 text-xs font-semibold">{row.status}</td>
                      <td className="py-3 px-4 text-xs text-slate-500">{formatDate(row.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingSettings(true);
            try {
              await api.adminUpdateSettings(settings);
              await refreshStatus();
              onNotify('success', 'Website content updated in AdminSettings.');
            } catch (err) {
              onNotify('error', err instanceof ApiError ? err.message : 'Save failed.');
            } finally {
              setSavingSettings(false);
            }
          }}
          className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm"
        >
          <h2 className="font-display text-lg font-bold text-navy-900">Website content & registration settings</h2>
          {[
            ['site_name', 'Platform name'],
            ['support_email', 'Support email'],
            ['hero_headline', 'Homepage hero headline'],
            ['hero_subheadline', 'Homepage hero subheadline'],
            ['announcement_text', 'Top announcement bar (leave blank to hide)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
              <input
                type="text"
                value={settings[key] || ''}
                onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          ))}
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={settings.allow_registrations !== 'false'}
              onChange={(e) => setSettings((prev) => ({ ...prev, allow_registrations: e.target.checked ? 'true' : 'false' }))}
            />
            <span>Allow new public user registrations</span>
          </label>
          <button type="submit" disabled={savingSettings} className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-md bg-navy-900 text-white disabled:opacity-50">
            {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Save Settings</span>
          </button>
        </form>
      )}
    </WorkspaceLayout>
  );
}
