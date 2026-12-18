import type {
  AdminOverviewStats,
  AiToolKind,
  AIUsageRecord,
  BackendStatus,
  EnquiryRecord,
  GeneratorInput,
  LandingPageData,
  PricingPlan,
  PublicSiteSettings,
  SubscriptionRecord,
  TemplateItem,
  UserProfile,
} from '../types/index.ts';
import type { GeneratedPagePayload } from '../utils/pageDefaults.ts';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'REQUEST_FAILED') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError('Unable to reach the application server. Check your connection and try again.', 0, 'NETWORK_ERROR');
  }

  const text = await res.text();
  let json: { ok?: boolean; data?: T; error?: string; code?: string } = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiError(`Unexpected server response (${res.status}).`, res.status, 'INVALID_RESPONSE');
  }

  if (!res.ok || json.ok === false) {
    throw new ApiError(json.error || `Request failed with status ${res.status}.`, res.status, json.code || 'REQUEST_FAILED');
  }

  return (json.data !== undefined ? json.data : (json as unknown as T));
}

export const api = {
  getConfigStatus: () => request<BackendStatus>('/api/config/status'),
  getPublicSettings: () => request<PublicSiteSettings>('/api/public/settings'),

  // Auth
  getAdminBootstrapStatus: () => request<{ canBootstrap: boolean; envAdminConfigured: boolean }>('/api/auth/admin-bootstrap-status'),
  register: (body: { name: string; email: string; company?: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  bootstrapAdmin: (body: { name: string; email: string; company?: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/bootstrap-admin', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<{ loggedOut: boolean }>('/api/auth/logout', { method: 'POST' }),
  me: () => request<{ user: UserProfile; quota: { used: number; limit: number; plan: string } }>('/api/auth/me'),
  updateProfile: (body: { name?: string; company?: string; avatarUrl?: string; currentPassword?: string; newPassword?: string }) =>
    request<{ user: UserProfile }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(body) }),
  forgotPassword: (email: string) =>
    request<{ message: string; emailDelivered: boolean }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body: { email: string; token: string; newPassword: string }) =>
    request<{ message: string }>('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // AI
  generatePage: (input: GeneratorInput) =>
    request<{ generated: GeneratedPagePayload; model: string; usageTracked: boolean; quota?: { used: number; limit: number } }>(
      '/api/ai/generate-page',
      { method: 'POST', body: JSON.stringify(input) }
    ),
  regenerateSection: (body: {
    sectionType: string;
    pageTitle: string;
    category: string;
    brandName: string;
    currentHeading?: string;
    currentSubheading?: string;
    instruction?: string;
  }) =>
    request<{ section: Record<string, unknown>; model: string; usageTracked: boolean }>(
      '/api/ai/regenerate-section',
      { method: 'POST', body: JSON.stringify(body) }
    ),
  runAiTool: (body: { tool: AiToolKind; businessName: string; category: string; description: string; targetAudience: string; objective: string }) =>
    request<{ result: Record<string, unknown>; model: string; usageTracked: boolean }>(
      '/api/ai/assistant-tool',
      { method: 'POST', body: JSON.stringify(body) }
    ),

  // Templates
  listTemplates: () => request<TemplateItem[]>('/api/templates'),

  // User Pages & Dashboard
  getDashboard: () =>
    request<{
      stats: { totalPages: number; publishedPages: number; draftPages: number; totalViews: number };
      pages: LandingPageData[];
      quota: { used: number; limit: number; plan: string; subscription: SubscriptionRecord | null };
    }>('/api/dashboard'),
  listPages: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<LandingPageData[]>(`/api/pages${suffix}`);
  },
  getPage: (id: string) => request<LandingPageData>(`/api/pages/${encodeURIComponent(id)}`),
  createPage: (page: LandingPageData) =>
    request<LandingPageData>('/api/pages', { method: 'POST', body: JSON.stringify(page) }),
  updatePage: (id: string, page: Partial<LandingPageData>) =>
    request<LandingPageData>(`/api/pages/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(page) }),
  deletePage: (id: string) =>
    request<{ deleted: boolean }>(`/api/pages/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  duplicatePage: (id: string) =>
    request<LandingPageData>(`/api/pages/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }),
  publishPage: (id: string, action: 'publish' | 'unpublish', slug?: string) =>
    request<LandingPageData>(`/api/pages/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      body: JSON.stringify({ action, slug }),
    }),

  // Enquiries & Billing
  submitEnquiry: (body: { type: 'contact' | 'newsletter' | 'upgrade_request'; name?: string; email: string; company?: string; subject?: string; message?: string }) =>
    request<{ id: string; message: string }>('/api/enquiries', { method: 'POST', body: JSON.stringify(body) }),
  requestCheckout: (planId: string) =>
    request<{ configured: boolean; checkoutUrl?: string; provider?: string; message: string }>('/api/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    }),

  // Admin
  adminOverview: () => request<{ stats: AdminOverviewStats }>('/api/admin/overview'),
  adminInitDatabase: () => request<{ ok: boolean; sheets: string[] }>('/api/admin/init-database', { method: 'POST' }),
  adminListUsers: (search?: string) =>
    request<UserProfile[]>(`/api/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  adminUpdateUser: (id: string, updates: { role?: string; status?: string; plan?: string; name?: string }) =>
    request<UserProfile>(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  adminDeleteUser: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminListPages: () => request<LandingPageData[]>('/api/admin/pages'),
  adminDeletePage: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/pages/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminUnpublishPage: (id: string) =>
    request<LandingPageData>(`/api/admin/pages/${encodeURIComponent(id)}/unpublish`, { method: 'POST' }),
  adminListTemplates: () => request<TemplateItem[]>('/api/admin/templates'),
  adminCreateTemplate: (tpl: Omit<TemplateItem, 'id' | 'source'>) =>
    request<TemplateItem>('/api/admin/templates', { method: 'POST', body: JSON.stringify(tpl) }),
  adminUpdateTemplate: (id: string, updates: Partial<TemplateItem>) =>
    request<TemplateItem>(`/api/admin/templates/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  adminDeleteTemplate: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/templates/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminListSubscriptions: () => request<SubscriptionRecord[]>('/api/admin/subscriptions'),
  adminUpdateSubscription: (body: { userId: string; userEmail: string; plan: string; status: string; aiLimit?: number }) =>
    request<SubscriptionRecord>('/api/admin/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
  adminListEnquiries: () => request<EnquiryRecord[]>('/api/admin/enquiries'),
  adminUpdateEnquiry: (id: string, status: string) =>
    request<EnquiryRecord>(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminDeleteEnquiry: (id: string) =>
    request<{ deleted: boolean }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminListAiUsage: () => request<AIUsageRecord[]>('/api/admin/ai-usage'),
  adminGetSettings: () => request<{ settings: Record<string, string>; plans: PricingPlan[] }>('/api/admin/settings'),
  adminUpdateSettings: (settings: Record<string, string>) =>
    request<Record<string, string>>('/api/admin/settings', { method: 'PATCH', body: JSON.stringify({ settings }) }),
  adminUpdatePlans: (plans: PricingPlan[]) =>
    request<PricingPlan[]>('/api/admin/plans', { method: 'PATCH', body: JSON.stringify({ plans }) }),
};
