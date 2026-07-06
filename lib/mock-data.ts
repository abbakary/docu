import type { Asset, User, Department, Document, AssetRelationship, AuditLog, ComplianceRule } from './types';

// Mock Users (emails must exist in `MOCK_USERS` in lib/store.ts for login)
export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'admin@institution.gov',
    name: 'John Administrator',
    role: 'admin',
    department: 'IT Department',
    isActive: true,
    createdAt: new Date('2024-01-01').toISOString(),
    lastLogin: new Date().toISOString(),
  },
  {
    id: 'user-2',
    email: 'officer@institution.gov',
    name: 'Sarah Intelligence',
    role: 'asset_manager',
    department: 'Asset Management',
    isActive: true,
    createdAt: new Date('2024-02-01').toISOString(),
    lastLogin: new Date().toISOString(),
  },
  {
    id: 'user-3',
    email: 'auditor@institution.gov',
    name: 'Mike Auditor',
    role: 'viewer',
    department: 'Internal Audit',
    isActive: true,
    createdAt: new Date('2024-03-01').toISOString(),
    lastLogin: new Date().toISOString(),
  },
];

// Mock Departments
export const mockDepartments: Department[] = [
  { id: 'dept-1', name: 'IT Department', code: 'IT', assetCount: 245 },
  { id: 'dept-2', name: 'Human Resources', code: 'HR', assetCount: 78 },
  { id: 'dept-3', name: 'Finance', code: 'FIN', assetCount: 112 },
  { id: 'dept-4', name: 'Operations', code: 'OPS', assetCount: 389 },
  { id: 'dept-5', name: 'Administration', code: 'ADM', assetCount: 156 },
];

// Mock Assets
export const mockAssets: Asset[] = [];

// Mock Documents
export const mockDocuments: Document[] = [
  {
    id: 'doc-1',
    assetId: 'asset-1',
    name: 'Dell Server Warranty',
    type: 'warranty',
    filePath: '/documents/warranty-001.html',
    previewUrl: '/documents/warranty-001.html',
    mimeType: 'text/html',
    fileSize: 18432,
    uploadedBy: 'user-2',
    uploadedAt: '2024-01-16T00:00:00.000Z',
    expiryDate: '2027-01-15T00:00:00.000Z',
    status: 'active',
    aiClassified: true,
    aiConfidence: 96,
  },
  {
    id: 'doc-2',
    assetId: 'asset-1',
    name: 'Server Purchase Invoice',
    type: 'invoice',
    filePath: '/documents/invoice-001.html',
    previewUrl: '/documents/invoice-001.html',
    mimeType: 'text/html',
    fileSize: 21504,
    uploadedBy: 'user-2',
    uploadedAt: '2024-01-16T00:00:00.000Z',
    status: 'active',
    aiClassified: true,
    aiConfidence: 98,
  },
  {
    id: 'doc-3',
    assetId: 'asset-6',
    name: 'Vehicle Insurance',
    type: 'insurance',
    filePath: '/documents/insurance-006.html',
    previewUrl: '/documents/insurance-006.html',
    mimeType: 'text/html',
    fileSize: 19968,
    uploadedBy: 'user-2',
    uploadedAt: '2023-06-20T00:00:00.000Z',
    expiryDate: '2024-06-20T00:00:00.000Z',
    status: 'expired',
    aiClassified: true,
    aiConfidence: 94,
  },
];

// Mock Relationships
export const mockRelationships: AssetRelationship[] = [
  {
    id: 'rel-1',
    parentAssetId: 'asset-4',
    childAssetId: 'asset-1',
    relationshipType: 'dependency',
    confidence: 95,
    createdBy: 'user-2',
    createdAt: new Date('2024-01-20'),
    aiSuggested: true,
  },
  {
    id: 'rel-2',
    parentAssetId: 'asset-4',
    childAssetId: 'asset-3',
    relationshipType: 'dependency',
    confidence: 92,
    createdBy: 'user-2',
    createdAt: new Date('2024-01-20'),
    aiSuggested: true,
  },
];

// Mock Audit Logs
export const mockAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    userId: 'user-1',
    action: 'USER_LOGIN',
    entityType: 'user',
    entityId: 'user-1',
    details: { ip: '192.168.1.100' },
    timestamp: new Date(),
  },
  {
    id: 'log-2',
    userId: 'user-2',
    action: 'DOCUMENT_UPLOAD',
    entityType: 'document',
    entityId: 'doc-1',
    details: { assetId: 'asset-1', documentType: 'warranty' },
    timestamp: new Date(Date.now() - 3600000),
  },
  {
    id: 'log-3',
    userId: 'user-2',
    action: 'AI_SUGGESTION_ACCEPTED',
    entityType: 'suggestion',
    entityId: 'sugg-1',
    details: { relationshipCreated: 'rel-1' },
    timestamp: new Date(Date.now() - 7200000),
  },
];

// Mock Compliance Rules
export const mockComplianceRules: ComplianceRule[] = [
  {
    id: 'rule-1',
    name: 'IT Equipment Documentation',
    description: 'All IT equipment must have warranty and invoice documents',
    requiredDocuments: ['warranty', 'invoice'],
    assetCategories: ['IT Equipment', 'Networking'],
    isActive: true,
  },
  {
    id: 'rule-2',
    name: 'Vehicle Documentation',
    description: 'All vehicles must have insurance, registration, and maintenance records',
    requiredDocuments: ['insurance', 'invoice', 'maintenance'],
    assetCategories: ['Vehicle'],
    isActive: true,
  },
];

// Dashboard Statistics
export const mockDashboardStats = {
  totalAssets: 3450,
  activeRelationships: 287,
  pendingSuggestions: 24,
  complianceScore: 78,
  documentsCount: 1245,
  criticalAlerts: 8,
  aiModelsActive: 12,
  storageUsed: 70,
};

// Asset Categories for Charts
export const assetCategoryData = [
  { category: 'IT Equipment', count: 892, value: 2450000 },
  { category: 'Vehicles', count: 156, value: 8900000 },
  { category: 'Furniture', count: 1245, value: 890000 },
  { category: 'Office Equipment', count: 567, value: 340000 },
  { category: 'Networking', count: 234, value: 1200000 },
  { category: 'Security', count: 178, value: 560000 },
];

// Monthly Activity Data
export const monthlyActivityData = [
  { month: 'Jan', assets: 120, documents: 85, suggestions: 34 },
  { month: 'Feb', assets: 145, documents: 92, suggestions: 41 },
  { month: 'Mar', assets: 98, documents: 78, suggestions: 28 },
  { month: 'Apr', assets: 167, documents: 110, suggestions: 52 },
  { month: 'May', assets: 134, documents: 95, suggestions: 38 },
  { month: 'Jun', assets: 189, documents: 125, suggestions: 61 },
];

// Compliance Status Data
export const complianceStatusData = [
  { status: 'Compliant', count: 2680, percentage: 78 },
  { status: 'Pending Review', count: 450, percentage: 13 },
  { status: 'Non-Compliant', count: 320, percentage: 9 },
];

// Recent Activities
export const recentActivities = [
  { id: 1, action: 'Image Enhancement Completed', icon: 'check', time: '2 min ago' },
  { id: 2, action: '3D Model Generated', icon: 'cube', time: '5 min ago' },
  { id: 3, action: 'Video Analysis in Progress', icon: 'video', time: '8 min ago' },
  { id: 4, action: 'Document Classification Done', icon: 'file', time: '12 min ago' },
  { id: 5, action: 'Relationship Suggested', icon: 'link', time: '15 min ago' },
];
