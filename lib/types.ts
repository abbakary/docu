// User Roles - 4 distinct roles with different access levels
export type UserRole = 'admin' | 'asset_manager' | 'operator' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

// Role permissions mapping
export const ROLE_PERMISSIONS = {
  admin: {
    label: 'System Administrator',
    description: 'Full system access including user management and settings',
    permissions: [
      'manage_users',
      'assign_roles',
      'configure_system',
      'view_audit_logs',
      'manage_assets',
      'manage_documents',
      'manage_compliance',
      'manage_ai_models',
      'view_analytics',
      'manage_settings',
      'full_access'
    ],
    allowedRoutes: ['*']
  },
  asset_manager: {
    label: 'Asset Manager',
    description: 'Manage assets, documents, relationships, and compliance',
    permissions: [
      'manage_assets',
      'manage_documents',
      'manage_relationships',
      'manage_dependencies',
      'view_ai_suggestions',
      'approve_ai_suggestions',
      'view_compliance',
      'manage_compliance',
      'view_analytics',
      'view_gis',
      'manage_tasks'
    ],
    allowedRoutes: [
      '/dashboard',
      '/assets',
      '/relationships',
      '/documents',
      '/ai-suggestions',
      '/ai-models',
      '/compliance',
      '/gis-map',
      '/dependencies',
      '/tasks',
      '/analytics'
    ]
  },
  operator: {
    label: 'Operator',
    description: 'Update assets, manage tasks, and view reports',
    permissions: [
      'view_assets',
      'update_assets',
      'view_documents',
      'upload_documents',
      'view_relationships',
      'view_ai_suggestions',
      'view_compliance',
      'manage_tasks',
      'view_analytics'
    ],
    allowedRoutes: [
      '/dashboard',
      '/assets',
      '/documents',
      '/relationships',
      '/ai-suggestions',
      '/tasks',
      '/analytics'
    ]
  },
  viewer: {
    label: 'Viewer',
    description: 'Read-only access to assets and reports',
    permissions: [
      'view_assets',
      'view_documents',
      'view_relationships',
      'view_compliance',
      'view_analytics'
    ],
    allowedRoutes: [
      '/dashboard',
      '/assets',
      '/documents',
      '/analytics'
    ]
  }
} as const;

// Asset Types
export interface Asset {
  id: string;
  name: string;
  serialNumber: string;
  category: string;
  department: string;
  status: 'active' | 'maintenance' | 'disposed' | 'transferred';
  value: number;
  purchaseDate: string;
  location?: string;
  lat?: number;
  lng?: number;
  qrCode?: string;
  barcode?: string;
  depreciationMethod?: string;
  usefulLifeYears?: number;
  salvageValue?: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Relationship Types
export interface AssetRelationship {
  id: string;
  parentAssetId: string;
  childAssetId: string;
  parentAssetName: string;
  childAssetName: string;
  relationshipType: 'parent-child' | 'dependency' | 'group' | 'contains' | 'requires';
  confidence: number;
  createdBy: string;
  createdAt: string;
  aiSuggested: boolean;
  status: 'active' | 'inactive';
}

// Document Types
export interface Document {
  id: string;
  assetId?: string;
  name: string;
  type: 'warranty' | 'invoice' | 'maintenance' | 'audit' | 'disposal' | 'insurance' | 'manual' | 'certificate' | 'other';
  filePath: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  expiryDate?: string;
  status: 'active' | 'expired' | 'archived';
  aiClassified: boolean;
  aiConfidence?: number;
  ocrText?: string;
  tags?: string[];
  /** Client-side blob URL or public path for in-app preview */
  previewUrl?: string;
  mimeType?: string;
}

// AI Model Types
export interface AIModel {
  id: string;
  name: string;
  type: 'classification' | 'relationship' | 'prediction' | 'ocr' | 'anomaly';
  status: 'active' | 'training' | 'inactive' | 'error';
  accuracy: number;
  version: string;
  lastTrained: string;
  trainingDataCount: number;
  description: string;
}

// AI Suggestion Types
export interface AISuggestion {
  id: string;
  type: 'relationship' | 'dependency' | 'classification' | 'compliance' | 'maintenance';
  assetId: string;
  assetName: string;
  relatedAssetId?: string;
  relatedAssetName?: string;
  suggestion: string;
  reason: string;
  confidence: number;
  status: 'pending' | 'accepted' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

// Compliance Types
export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  requiredDocuments: string[];
  assetCategories: string[];
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  severity: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
  createdAt: string;
}

export interface ComplianceCheck {
  id: string;
  ruleId: string;
  ruleName: string;
  assetId?: string;
  assetName?: string;
  status: 'compliant' | 'non_compliant' | 'pending' | 'waived';
  score: number;
  findings: string;
  checkedAt: string;
  nextCheckAt: string;
  checkedBy: string;
}

export interface ComplianceAlert {
  id: string;
  alertType: 'missing_document' | 'expired_warranty' | 'incomplete_record' | 'overdue_maintenance';
  message: string;
  assetId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'resolved';
}

// Audit Log Types
export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout' | 'export' | 'approve' | 'reject';
  entityType: 'asset' | 'document' | 'relationship' | 'user' | 'compliance' | 'ai_suggestion' | 'setting';
  entityId: string;
  entityName: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
  status: 'success' | 'failed';
}

// Task Types
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'paused';
  priority: 'critical' | 'high' | 'medium' | 'low';
  assigneeId: string;
  assigneeName: string;
  dueDate: string;
  progress: number;
  category: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: 'ai_suggestion' | 'compliance_alert' | 'system' | 'document' | 'task' | 'asset';
  title: string;
  message: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  link?: string;
}

// Department Types
export interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string;
  managerName?: string;
  assetCount: number;
  userCount: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalAssets: number;
  activeRelationships: number;
  pendingSuggestions: number;
  complianceScore: number;
  documentsCount: number;
  criticalAlerts: number;
  tasksInProgress: number;
  aiModelsActive: number;
}

// Navigation Item
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  roles: UserRole[];
  badge?: number;
  children?: NavItem[];
}

// GIS Location
export interface GISLocation {
  id: string;
  name: string;
  type: 'datacenter' | 'facility' | 'edge' | 'backup' | 'office';
  lat: number;
  lng: number;
  assetCount: number;
  status: 'active' | 'warning' | 'critical';
  address?: string;
}

// Dependency
export interface Dependency {
  id: string;
  sourceAssetId: string;
  sourceAssetName: string;
  targetAssetId: string;
  targetAssetName: string;
  dependencyType: 'hard' | 'soft' | 'optional';
  direction: 'upstream' | 'downstream' | 'bidirectional';
  criticality: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  status: 'active' | 'inactive' | 'deprecated';
  createdAt: string;
}
