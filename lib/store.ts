import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, setToken } from './api';
import type { User, Notification, AISuggestion, UserRole, ComplianceAlert } from './types';

// Main app store - combines auth and UI state
interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  permissions: string[];
  allowedRoutes: string[];
  sidebarCollapsed: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  toggleSidebar: () => void;
  hasPermission: (permission: string) => boolean;
  canAccessRoute: (route: string) => boolean;
  hydrateSession: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      permissions: [],
      allowedRoutes: [],
      sidebarCollapsed: false,

      login: async (email: string, password: string) => {
        try {
          const res = await api.auth.login(email, password);
          setToken(res.access_token);
          const me = await api.auth.me();
          set({
            currentUser: me.user,
            isAuthenticated: true,
            permissions: me.permissions,
            allowedRoutes: me.allowedRoutes,
          });
          return true;
        } catch {
          return false;
        }
      },

      hydrateSession: async () => {
        try {
          const me = await api.auth.me();
          set({
            currentUser: me.user,
            isAuthenticated: true,
            permissions: me.permissions,
            allowedRoutes: me.allowedRoutes,
          });
        } catch {
          setToken(null);
          set({ currentUser: null, isAuthenticated: false, permissions: [], allowedRoutes: [] });
        }
      },

      logout: () => {
        setToken(null);
        api.auth.logout().catch(() => {});
        set({ currentUser: null, isAuthenticated: false, permissions: [], allowedRoutes: [] });
      },
      
      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
      },
      
      hasPermission: (permission: string) => {
        const { permissions } = get();
        if (permissions.includes('*')) return true;
        return permissions.includes(permission);
      },

      canAccessRoute: (route: string) => {
        const { allowedRoutes } = get();
        if (allowedRoutes.includes('*')) return true;
        return allowedRoutes.some((r) => route.startsWith(r));
      },
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);

// Notification store
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [
    {
      id: '1',
      userId: '1',
      type: 'ai_suggestion',
      title: 'New AI Suggestion',
      message: 'AI detected potential relationship between Server Cluster and UPS System',
      isRead: false,
      priority: 'high',
      createdAt: new Date().toISOString(),
      link: '/ai-suggestions',
    },
    {
      id: '2',
      userId: '1',
      type: 'compliance_alert',
      title: 'Compliance Alert',
      message: 'Warranty document missing for Dell PowerEdge Server',
      isRead: false,
      priority: 'medium',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      link: '/compliance',
    },
    {
      id: '3',
      userId: '1',
      type: 'task',
      title: 'Task Assigned',
      message: 'You have been assigned to "Server Migration - Phase 2"',
      isRead: true,
      priority: 'high',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      link: '/tasks',
    },
  ],
  unreadCount: 2,
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),
  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));

// Compliance alerts (dashboard compliance page)
interface ComplianceAlertsState {
  alerts: ComplianceAlert[];
  resolveAlert: (id: string) => void;
}

export const useComplianceAlertsStore = create<ComplianceAlertsState>((set) => ({
  alerts: [
    {
      id: 'ca-1',
      alertType: 'missing_document',
      message: 'Warranty certificate missing for registered server asset',
      assetId: 'asset-1',
      severity: 'high',
      status: 'open',
    },
    {
      id: 'ca-2',
      alertType: 'expired_warranty',
      message: 'Warranty coverage has expired — renewal recommended',
      assetId: 'asset-2',
      severity: 'medium',
      status: 'open',
    },
    {
      id: 'ca-3',
      alertType: 'incomplete_record',
      message: 'Asset record missing required classification fields',
      assetId: 'asset-3',
      severity: 'critical',
      status: 'open',
    },
    {
      id: 'ca-4',
      alertType: 'overdue_maintenance',
      message: 'Preventive maintenance check is past due',
      assetId: 'asset-1',
      severity: 'low',
      status: 'resolved',
    },
  ],
  resolveAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, status: 'resolved' as const } : a
      ),
    })),
}));

// AI Suggestions store
interface SuggestionsState {
  suggestions: AISuggestion[];
  acceptSuggestion: (id: string) => void;
  rejectSuggestion: (id: string) => void;
}

export const useSuggestionsStore = create<SuggestionsState>((set) => ({
  suggestions: [
    {
      id: '1',
      type: 'relationship',
      assetId: 'asset-1',
      assetName: 'Dell Monitor',
      relatedAssetId: 'asset-2',
      relatedAssetName: 'Desktop Set 01',
      suggestion: 'Dell Monitor may belong to Desktop Set 01',
      reason: 'Same department, similar naming pattern, purchased together on same date',
      confidence: 94,
      status: 'pending',
      priority: 'high',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      type: 'dependency',
      assetId: 'asset-3',
      assetName: 'Server Room UPS',
      relatedAssetId: 'asset-4',
      relatedAssetName: 'Network Switch Cluster',
      suggestion: 'Server Room UPS is critical for Network Switch Cluster',
      reason: 'Power dependency detected through location analysis and infrastructure mapping',
      confidence: 89,
      status: 'pending',
      priority: 'critical',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '3',
      type: 'classification',
      assetId: 'asset-5',
      assetName: 'Document #12847',
      suggestion: 'Document classified as Warranty Certificate',
      reason: 'OCR detected warranty terms, expiry date (2025-12-31), and manufacturer signature',
      confidence: 96,
      status: 'pending',
      priority: 'medium',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: '4',
      type: 'maintenance',
      assetId: 'asset-6',
      assetName: 'HVAC System - Building A',
      suggestion: 'Schedule preventive maintenance for HVAC System',
      reason: 'Last maintenance was 11 months ago, recommended cycle is 12 months',
      confidence: 92,
      status: 'pending',
      priority: 'high',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
  acceptSuggestion: (id) =>
    set((state) => ({
      suggestions: state.suggestions.map((s) =>
        s.id === id ? { ...s, status: 'accepted', reviewedAt: new Date().toISOString() } : s
      ),
    })),
  rejectSuggestion: (id) =>
    set((state) => ({
      suggestions: state.suggestions.map((s) =>
        s.id === id ? { ...s, status: 'rejected', reviewedAt: new Date().toISOString() } : s
      ),
    })),
}));
