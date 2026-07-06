'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { AISuggestion } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Network,
  FileText,
  AlertTriangle,
  TrendingUp,
  Filter,
  ArrowLeft,
} from 'lucide-react';
import { Label } from '@/components/ui/label';

type ViewMode = 'list' | 'view';

export default function AISuggestionsPage() {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSuggestions = useCallback(async () => {
    try {
      const res = await api.ai.suggestions();
      setSuggestions(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  const acceptSuggestion = async (id: string) => {
    await api.ai.accept(id);
    await loadSuggestions();
  };

  const rejectSuggestion = async (id: string) => {
    await api.ai.reject(id);
    await loadSuggestions();
  };
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedSuggestion, setSelectedSuggestion] = useState<(typeof suggestions)[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredSuggestions = suggestions.filter((s) => {
    const matchesSearch = s.suggestion.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || s.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const pendingCount = suggestions.filter((s) => s.status === 'pending').length;
  const acceptedCount = suggestions.filter((s) => s.status === 'accepted').length;
  const rejectedCount = suggestions.filter((s) => s.status === 'rejected').length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'relationship':
        return Network;
      case 'dependency':
        return TrendingUp;
      case 'classification':
        return FileText;
      case 'compliance':
        return AlertTriangle;
      default:
        return Sparkles;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'relationship':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Relationship</Badge>;
      case 'dependency':
        return <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">Dependency</Badge>;
      case 'classification':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Classification</Badge>;
      case 'compliance':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Compliance</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>;
      case 'accepted':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Accepted</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleView = (suggestion: (typeof suggestions)[0]) => {
    setSelectedSuggestion(suggestion);
    setViewMode('view');
  };

  const handleBack = () => {
    setSelectedSuggestion(null);
    setViewMode('list');
  };

  const handleAccept = async (id: string) => {
    await acceptSuggestion(id);
    if (viewMode === 'view') handleBack();
  };

  const handleReject = async (id: string) => {
    await rejectSuggestion(id);
    if (viewMode === 'view') handleBack();
  };

  // List View
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Suggestions</h1>
            <p className="text-slate-500 mt-1">Review and manage AI-generated recommendations</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-amber-100 text-amber-700">
              {pendingCount} pending
            </Badge>
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
              {acceptedCount} accepted
            </Badge>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-violet-500 to-purple-600 text-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/80">Total Suggestions</p>
                  <p className="text-2xl font-bold mt-1">{suggestions.length}</p>
                </div>
                <Sparkles className="w-8 h-8 text-white/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Pending Review</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Accepted</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">{acceptedCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Rejected</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">{rejectedCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-red-50">
                  <XCircle className="w-5 h-5 text-red-600" />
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
                  placeholder="Search suggestions..."
                  className="pl-10 bg-slate-50 border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="relationship">Relationship</SelectItem>
                  <SelectItem value="dependency">Dependency</SelectItem>
                  <SelectItem value="classification">Classification</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="all">All Suggestions</TabsTrigger>
            <TabsTrigger value="relationship">Relationships</TabsTrigger>
            <TabsTrigger value="dependency">Dependencies</TabsTrigger>
            <TabsTrigger value="classification">Classifications</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredSuggestions.map((suggestion) => {
                const Icon = getTypeIcon(suggestion.type);
                return (
                  <Card key={suggestion.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            {getTypeBadge(suggestion.type)}
                            {getStatusBadge(suggestion.status)}
                          </div>
                          <p className="font-medium text-slate-900">{suggestion.suggestion}</p>
                          <p className="text-sm text-slate-500 mt-1">{suggestion.reason}</p>
                          
                          <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-slate-500">Confidence:</span>
                              <span className="font-semibold text-emerald-600">{suggestion.confidence}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleView(suggestion)}>
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              {suggestion.status === 'pending' && (
                                <>
                                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleAccept(suggestion.id)}>
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                    Accept
                                  </Button>
                                  <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => handleReject(suggestion.id)}>
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // View Mode
  if (viewMode === 'view' && selectedSuggestion) {
    const Icon = getTypeIcon(selectedSuggestion.type);
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Suggestions
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-white">AI Suggestion Details</CardTitle>
                  <CardDescription className="text-white/80">
                    {selectedSuggestion.type.charAt(0).toUpperCase() + selectedSuggestion.type.slice(1)} Suggestion
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <Label className="text-slate-500 text-sm">Suggestion</Label>
                  <p className="font-medium text-lg text-slate-900 mt-1">{selectedSuggestion.suggestion}</p>
                </div>
                
                <div>
                  <Label className="text-slate-500 text-sm">Reason</Label>
                  <p className="font-medium text-slate-700 mt-1">{selectedSuggestion.reason}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-slate-500 text-sm">Type</Label>
                    <div className="mt-1">{getTypeBadge(selectedSuggestion.type)}</div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedSuggestion.status)}</div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Confidence</Label>
                    <p className="font-bold text-2xl text-emerald-600 mt-1">{selectedSuggestion.confidence}%</p>
                  </div>
                </div>

                {selectedSuggestion.status === 'pending' && (
                  <div className="flex gap-3 mt-8 pt-6 border-t">
                    <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleAccept(selectedSuggestion.id)}>
                      <CheckCircle2 className="w-4 h-4" />
                      Accept Suggestion
                    </Button>
                    <Button variant="outline" className="gap-2 text-red-600 hover:text-red-700" onClick={() => handleReject(selectedSuggestion.id)}>
                      <XCircle className="w-4 h-4" />
                      Reject Suggestion
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">AI Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-violet-50 rounded-lg border border-violet-100">
                  <p className="text-sm font-medium text-violet-900">Pattern Detected</p>
                  <p className="text-xs text-violet-600 mt-1">Similar naming convention identified across multiple assets</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm font-medium text-blue-900">Location Match</p>
                  <p className="text-xs text-blue-600 mt-1">Assets are located in the same geographic area</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Related Assets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {['Dell Server', 'HP Monitor', 'Cisco Switch'].map((asset, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="text-sm text-slate-700">{asset}</span>
                    <Badge variant="outline" className="text-xs">Related</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
