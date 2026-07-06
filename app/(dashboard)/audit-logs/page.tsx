'use client';

import { useState } from 'react';
import { mockAuditLogs, mockUsers } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ClipboardList,
  Search,
  Download,
  Eye,
  ArrowLeft,
  User,
  FileText,
  Shield,
  Sparkles,
  LogIn,
  Activity,
  Calendar,
  Filter,
} from 'lucide-react';

type ViewMode = 'list' | 'view';

export default function AuditLogsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedLog, setSelectedLog] = useState<(typeof mockAuditLogs)[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Extended mock data for demo
  const extendedLogs = [
    ...mockAuditLogs,
    {
      id: 'log-4',
      userId: 'user-3',
      action: 'COMPLIANCE_CHECK',
      entityType: 'compliance',
      entityId: 'comp-1',
      details: { status: 'passed', assetsChecked: 45 },
      timestamp: new Date(Date.now() - 14400000),
    },
    {
      id: 'log-5',
      userId: 'user-2',
      action: 'RELATIONSHIP_CREATED',
      entityType: 'relationship',
      entityId: 'rel-2',
      details: { parentAsset: 'Server', childAsset: 'Monitor' },
      timestamp: new Date(Date.now() - 18000000),
    },
    {
      id: 'log-6',
      userId: 'user-1',
      action: 'USER_CREATED',
      entityType: 'user',
      entityId: 'user-4',
      details: { email: 'newuser@institution.gov', role: 'intelligence_officer' },
      timestamp: new Date(Date.now() - 86400000),
    },
  ];

  const filteredLogs = extendedLogs.filter((log) => {
    const user = mockUsers.find((u) => u.id === log.userId);
    const matchesSearch =
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const getActionIcon = (action: string) => {
    if (action.includes('LOGIN')) return LogIn;
    if (action.includes('DOCUMENT')) return FileText;
    if (action.includes('AI')) return Sparkles;
    if (action.includes('COMPLIANCE')) return Shield;
    if (action.includes('USER')) return User;
    return Activity;
  };

  const getActionBadge = (action: string) => {
    const colors: Record<string, string> = {
      USER_LOGIN: 'bg-blue-100 text-blue-700',
      DOCUMENT_UPLOAD: 'bg-emerald-100 text-emerald-700',
      AI_SUGGESTION_ACCEPTED: 'bg-violet-100 text-violet-700',
      COMPLIANCE_CHECK: 'bg-amber-100 text-amber-700',
      RELATIONSHIP_CREATED: 'bg-cyan-100 text-cyan-700',
      USER_CREATED: 'bg-rose-100 text-rose-700',
    };
    const label = action.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
    return <Badge className={`${colors[action] || 'bg-slate-100 text-slate-700'}`}>{label}</Badge>;
  };

  const getUserName = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    return user?.name || 'Unknown User';
  };

  const getUserRole = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    return user?.role || 'unknown';
  };

  const handleView = (log: (typeof mockAuditLogs)[0]) => {
    setSelectedLog(log);
    setViewMode('view');
  };

  const handleBack = () => {
    setSelectedLog(null);
    setViewMode('list');
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  // List View
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
            <p className="text-slate-500 mt-1">Track all system activities and user actions</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Logs
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Events</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{extendedLogs.length}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Today</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {extendedLogs.filter((l) => {
                      const today = new Date();
                      return l.timestamp.toDateString() === today.toDateString();
                    }).length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">User Actions</p>
                  <p className="text-2xl font-bold text-violet-600 mt-1">
                    {extendedLogs.filter((l) => l.entityType === 'user').length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-violet-50">
                  <User className="w-5 h-5 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">AI Events</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {extendedLogs.filter((l) => l.action.includes('AI')).length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search logs..."
                  className="pl-10 bg-slate-50 border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="USER_LOGIN">User Login</SelectItem>
                  <SelectItem value="DOCUMENT_UPLOAD">Document Upload</SelectItem>
                  <SelectItem value="AI_SUGGESTION_ACCEPTED">AI Suggestion</SelectItem>
                  <SelectItem value="COMPLIANCE_CHECK">Compliance Check</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-full sm:w-40 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Logs Table */}
        <Card className="border-0 shadow-sm bg-white overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="font-semibold">Event</TableHead>
                <TableHead className="font-semibold">User</TableHead>
                <TableHead className="font-semibold">Entity</TableHead>
                <TableHead className="font-semibold">Timestamp</TableHead>
                <TableHead className="font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const Icon = getActionIcon(log.action);
                return (
                  <TableRow key={log.id} className="hover:bg-slate-50/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                          {getActionBadge(log.action)}
                          <p className="text-xs text-slate-500 mt-1">ID: {log.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{getUserName(log.userId)}</p>
                        <p className="text-xs text-slate-500 capitalize">{getUserRole(log.userId).replace('_', ' ')}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-slate-700 capitalize">{log.entityType}</p>
                        <p className="text-xs text-slate-500">{log.entityId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-slate-900">{formatTimestamp(log.timestamp)}</p>
                        <p className="text-xs text-slate-500">{log.timestamp.toLocaleString()}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end">
                        <Button variant="ghost" size="sm" onClick={() => handleView(log)}>
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>
    );
  }

  // View Mode
  if (viewMode === 'view' && selectedLog) {
    const Icon = getActionIcon(selectedLog.action);
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Audit Logs
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-t-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-white">Audit Log Details</CardTitle>
                  <CardDescription className="text-white/80">Event ID: {selectedLog.id}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Action</Label>
                    <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">User</Label>
                    <p className="font-medium text-slate-900 mt-1">{getUserName(selectedLog.userId)}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Entity Type</Label>
                    <p className="font-medium text-slate-900 mt-1 capitalize">{selectedLog.entityType}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Timestamp</Label>
                    <p className="font-medium text-slate-900 mt-1">{selectedLog.timestamp.toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Entity ID</Label>
                    <p className="font-medium text-slate-900 mt-1 font-mono">{selectedLog.entityId}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">IP Address</Label>
                    <p className="font-medium text-slate-900 mt-1 font-mono">{selectedLog.ipAddress || '192.168.1.100'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Label className="text-slate-500 text-sm">Event Details</Label>
                <pre className="mt-2 p-4 bg-slate-50 rounded-lg overflow-x-auto text-sm font-mono text-slate-700">
                  {JSON.stringify(selectedLog.details, null, 2)}
                </pre>
              </div>
            </CardContent>
          </Card>

          <div className="col-span-12 lg:col-span-4">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">User Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold">
                    {getUserName(selectedLog.userId).split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{getUserName(selectedLog.userId)}</p>
                    <p className="text-sm text-slate-500 capitalize">{getUserRole(selectedLog.userId).replace('_', ' ')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
