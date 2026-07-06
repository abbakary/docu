'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { ComplianceAlert } from '@/lib/types';
import { mockComplianceRules, complianceStatusData, mockAssets } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Shield,
  Plus,
  Search,
  Eye,
  Edit2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowLeft,
  FileText,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

type ViewMode = 'list' | 'view' | 'edit' | 'add';

export default function CompliancePage() {
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([]);
  const [complianceScore, setComplianceScore] = useState(78);

  const loadCompliance = useCallback(async () => {
    try {
      const [alertsRes, scoreRes] = await Promise.all([
        api.compliance.alerts(),
        api.compliance.score(),
      ]);
      setAlerts(alertsRes.data);
      setComplianceScore(scoreRes.data.complianceScore);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadCompliance();
  }, [loadCompliance]);

  const resolveAlert = async (id: string) => {
    await api.compliance.resolveAlert(id);
    await loadCompliance();
  };
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedRule, setSelectedRule] = useState<(typeof mockComplianceRules)[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const complianceScoreDisplay = complianceScore;
  const totalAssets = mockAssets.length;
  const compliantAssets = Math.floor(totalAssets * (complianceScoreDisplay / 100));

  const getSeverityBadge = (severity: string) => {
    const colors: Record<string, string> = {
      critical: 'bg-red-100 text-red-700',
      high: 'bg-amber-100 text-amber-700',
      medium: 'bg-blue-100 text-blue-700',
      low: 'bg-slate-100 text-slate-700',
    };
    return <Badge className={`${colors[severity]} hover:${colors[severity]}`}>{severity.charAt(0).toUpperCase() + severity.slice(1)}</Badge>;
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'missing_document':
        return FileText;
      case 'expired_warranty':
        return Clock;
      case 'incomplete_record':
        return AlertTriangle;
      case 'overdue_maintenance':
        return AlertTriangle;
      default:
        return AlertTriangle;
    }
  };

  const handleView = (rule: (typeof mockComplianceRules)[0]) => {
    setSelectedRule(rule);
    setViewMode('view');
  };

  const handleEdit = (rule: (typeof mockComplianceRules)[0]) => {
    setSelectedRule(rule);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedRule(null);
    setViewMode('add');
  };

  const handleBack = () => {
    setSelectedRule(null);
    setViewMode('list');
  };

  const getAssetName = (assetId: string) => {
    const asset = mockAssets.find((a) => a.id === assetId);
    return asset?.name || 'Unknown Asset';
  };

  // List View
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Compliance Dashboard</h1>
            <p className="text-slate-500 mt-1">Monitor compliance status and manage rules</p>
          </div>
          <Button onClick={handleAdd} className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
            <Plus className="w-4 h-4" />
            Add Rule
          </Button>
        </div>

        {/* Compliance Score Card */}
        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-4 border-0 shadow-sm bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-white/80">Overall Compliance Score</p>
                  <p className="text-5xl font-bold mt-2">{complianceScore}%</p>
                </div>
                <div className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center">
                  <Shield className="w-10 h-10 text-white" />
                </div>
              </div>
              <Progress value={complianceScore} className="h-2 bg-white/30" />
              <p className="text-sm text-white/80 mt-3">
                {compliantAssets} of {totalAssets} assets are fully compliant
              </p>
            </CardContent>
          </Card>

          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Compliance Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {complianceStatusData.map((item, index) => (
                  <div key={item.status} className="text-center p-4 rounded-xl bg-slate-50">
                    <div
                      className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${
                        index === 0 ? 'bg-emerald-100' : index === 1 ? 'bg-amber-100' : 'bg-red-100'
                      }`}
                    >
                      {index === 0 ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      ) : index === 1 ? (
                        <Clock className="w-6 h-6 text-amber-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600" />
                      )}
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{item.count}</p>
                    <p className="text-sm text-slate-500">{item.status}</p>
                    <p className="text-xs text-slate-400 mt-1">{item.percentage}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Section */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Active Compliance Alerts</CardTitle>
              <Badge variant="destructive">{alerts.filter((a) => a.status === 'open').length} Open</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert) => {
                const Icon = getAlertIcon(alert.alertType);
                return (
                  <div
                    key={alert.id}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      alert.status === 'resolved' ? 'bg-slate-50' : 'bg-red-50 border border-red-100'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${alert.status === 'resolved' ? 'bg-slate-200' : 'bg-red-100'}`}>
                        <Icon className={`w-5 h-5 ${alert.status === 'resolved' ? 'text-slate-500' : 'text-red-600'}`} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{alert.message}</p>
                        <p className="text-sm text-slate-500">{getAssetName(alert.assetId)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getSeverityBadge(alert.severity)}
                      {alert.status === 'open' ? (
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => resolveAlert(alert.id)}>
                          Resolve
                        </Button>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Resolved</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Compliance Rules */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Compliance Rules</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search rules..."
                  className="pl-10 bg-slate-50 border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockComplianceRules.map((rule) => (
                <div key={rule.id} className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-emerald-50">
                        <Shield className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{rule.name}</h4>
                        <p className="text-sm text-slate-500 mt-1">{rule.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {rule.requiredDocuments.map((doc) => (
                            <Badge key={doc} variant="outline" className="text-xs">{doc}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Badge className={rule.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                    <Button variant="ghost" size="sm" onClick={() => handleView(rule)}>
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(rule)}>
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // View Mode
  if (viewMode === 'view' && selectedRule) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Compliance
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-white">{selectedRule.name}</CardTitle>
                  <CardDescription className="text-white/80">Compliance Rule</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <Label className="text-slate-500 text-sm">Description</Label>
                  <p className="font-medium text-slate-900 mt-1">{selectedRule.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-slate-500 text-sm">Required Documents</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedRule.requiredDocuments.map((doc) => (
                        <Badge key={doc} className="bg-blue-100 text-blue-700 hover:bg-blue-100">{doc}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Asset Categories</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedRule.assetCategories.map((cat) => (
                        <Badge key={cat} variant="outline">{cat}</Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-slate-500 text-sm">Status</Label>
                  <div className="mt-1">
                    <Badge className={selectedRule.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                      {selectedRule.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-3 pt-6 border-t">
                  <Button onClick={() => handleEdit(selectedRule)} className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                    <Edit2 className="w-4 h-4" />
                    Edit Rule
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="col-span-12 lg:col-span-4">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Rule Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-lg">
                  <p className="text-sm text-emerald-600">Assets Compliant</p>
                  <p className="text-2xl font-bold text-emerald-700">156</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-600">Assets Non-Compliant</p>
                  <p className="text-2xl font-bold text-red-700">12</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Edit/Add Mode
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Compliance
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="border-b">
          <CardTitle className="text-xl">
            {viewMode === 'add' ? 'Create Compliance Rule' : 'Edit Compliance Rule'}
          </CardTitle>
          <CardDescription>
            {viewMode === 'add' ? 'Define a new compliance rule' : `Editing: ${selectedRule?.name}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Rule Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Rule Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter rule name"
                    defaultValue={selectedRule?.name || ''}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select defaultValue={selectedRule?.isActive ? 'active' : 'inactive'}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2 mt-6">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the compliance rule..."
                  defaultValue={selectedRule?.description || ''}
                  className="bg-slate-50 border-slate-200 min-h-[100px]"
                />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Required Documents</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['Warranty', 'Invoice', 'Maintenance', 'Insurance', 'Audit', 'Disposal'].map((doc) => (
                  <div key={doc} className="flex items-center gap-2">
                    <Checkbox id={doc} defaultChecked={selectedRule?.requiredDocuments.includes(doc.toLowerCase())} />
                    <Label htmlFor={doc} className="text-sm">{doc}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={handleBack}>
                Cancel
              </Button>
              <Button type="submit" className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                {viewMode === 'add' ? 'Create Rule' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
