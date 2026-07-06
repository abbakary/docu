import type {
  Asset,
  AISuggestion,
  ComplianceAlert,
  DashboardStats,
  Document,
  Notification,
  User,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem('access_token', token);
  else localStorage.removeItem('access_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(err.detail || 'Request failed', res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ access_token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () =>
      request<{
        user: User;
        permissions: string[];
        allowedRoutes: string[];
      }>('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' }),
  },

  assets: {
    list: (params?: Record<string, string>) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<{ data: Asset[] }>(`/assets${q}`);
    },
    get: (id: string) => request<{ data: Asset }>(`/assets/${id}`),
    create: (body: Partial<Asset>) =>
      request<{ data: Asset }>('/assets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Asset>) =>
      request<{ data: Asset }>(`/assets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id: string) => request(`/assets/${id}`, { method: 'DELETE' }),
    gis: () => request<{ data: Asset[] }>('/assets/gis/list'),
    departments: () => request<{ data: { id: string; name: string; code: string; assetCount: number }[] }>('/assets/departments/list'),
  },

  documents: {
    list: (params?: Record<string, string>) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<{ data: Document[] }>(`/documents${q}`);
    },
    stats: () =>
      request<{ data: { total: number; aiClassified: number; active: number; expired: number } }>(
        '/documents/stats'
      ),
    upload: (formData: FormData) =>
      request<{ data: Document }>('/documents', { method: 'POST', body: formData }),
    delete: (id: string) => request(`/documents/${id}`, { method: 'DELETE' }),
    previewUrl: (id: string) => `${API_BASE}/documents/${id}/preview`,
  },

  ai: {
    suggestions: (params?: Record<string, string>) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<{ data: AISuggestion[] }>(`/ai/suggestions${q}`);
    },
    suggestionStats: () =>
      request<{ data: { total: number; pending: number; accepted: number; rejected: number } }>(
        '/ai/suggestions/stats'
      ),
    accept: (id: string) =>
      request<{ data: AISuggestion }>(`/ai/suggestions/${id}/accept`, { method: 'POST' }),
    reject: (id: string) =>
      request<{ data: AISuggestion }>(`/ai/suggestions/${id}/reject`, { method: 'POST' }),
    analyze: (assetId?: string) =>
      request<{ data: AISuggestion[] }>(
        `/ai/analyze${assetId ? `?asset_id=${assetId}` : ''}`,
        { method: 'POST' }
      ),
    models: () => request<{ data: unknown[] }>('/ai/models'),
  },

  compliance: {
    score: () => request<{ data: { complianceScore: number; totalAssets: number; openAlerts: number } }>('/compliance/score'),
    rules: () => request<{ data: unknown[] }>('/compliance/rules'),
    alerts: (status?: string) =>
      request<{ data: ComplianceAlert[] }>(
        `/compliance/alerts${status ? `?status=${status}` : ''}`
      ),
    resolveAlert: (id: string) =>
      request<{ data: ComplianceAlert }>(`/compliance/alerts/${id}/resolve`, { method: 'POST' }),
    runChecks: () => request('/compliance/checks/run', { method: 'POST' }),
  },

  dashboard: {
    stats: () => request<{ data: DashboardStats }>('/dashboard/stats'),
    assetCategories: () => request<{ data: { category: string; count: number; value: number }[] }>('/dashboard/charts/asset-categories'),
    monthlyActivity: () => request<{ data: { month: string; assets: number; documents: number }[] }>('/dashboard/charts/monthly-activity'),
    recentActivity: () => request<{ data: { id: string; action: string; user: string; time: string }[] }>('/dashboard/recent-activity'),
  },

  relationships: {
    list: () => request<{ data: any[] }>('/relationships'),
    create: (body: any) => request<{ data: any }>('/relationships', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) => request<{ data: any }>(`/relationships/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id: string) => request(`/relationships/${id}`, { method: 'DELETE' }),
  },
  dependencies: {
    list: () => request<{ data: any[] }>('/dependencies'),
    create: (body: any) => request<{ data: any }>('/dependencies', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) => request<{ data: any }>(`/dependencies/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id: string) => request(`/dependencies/${id}`, { method: 'DELETE' }),
  },
  tasks: () => request<{ data: unknown[] }>('/tasks'),
  notifications: () => request<{ data: Notification[] }>('/notifications'),
  markNotificationRead: (id: string) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
  users: () => request<{ data: User[] }>('/users'),
  auditLogs: () => request<{ data: unknown[] }>('/audit-logs'),
  search: (q: string) => request<{ data: { assets: { id: string; name: string }[]; documents: { id: string; name: string }[] } }>(`/search?q=${encodeURIComponent(q)}`),
};
