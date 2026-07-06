'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Network,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  ArrowLeft,
  Sparkles,
  Link2,
  GitBranch,
  Layers,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Info,
  Building2,
  MapPin,
  DollarSign,
  Activity,
  ShieldAlert,
  Loader2,
  RotateCw,
} from 'lucide-react';

interface Relationship {
  id: string;
  parentAssetId: string;
  childAssetId: string;
  parentAssetName: string;
  childAssetName: string;
  relationshipType: 'parent-child' | 'dependency' | 'group' | string;
  confidence: number;
  createdBy?: string;
  createdAt: string;
  aiSuggested: boolean;
  status: string;
}

interface Suggestion {
  id: string;
  type: string;
  assetId: string;
  assetName: string;
  relatedAssetId?: string;
  relatedAssetName?: string;
  reason: string;
  confidence: number;
  priority: string;
  status: string;
}

type ViewMode = 'list' | 'view' | 'edit' | 'add';

export default function RelationshipsPage() {
  const { currentUser } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedRelationship, setSelectedRelationship] = useState<Relationship | null>(null);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');

  // Backend state
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form Fields State
  const [parentAssetId, setParentAssetId] = useState('');
  const [childAssetId, setChildAssetId] = useState('');
  const [relationshipType, setRelationshipType] = useState('parent-child');
  const [confidence, setConfidence] = useState<number>(100);
  const [formError, setFormError] = useState('');

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'asset_manager';

  // 1. Fetch Real Database Data & AI Suggestions
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const relRes = await api.relationships.list();
      const assetsRes = await api.assets.list();
      const sugRes = await api.ai.suggestions();
      
      setRelationships(relRes.data || []);
      setAssets(assetsRes.data || []);
      
      // Filter out only pending relationship suggestions
      const pendingRels = (sugRes.data || []).filter(
        (s: any) => s.type === 'relationship' && s.status === 'pending'
      );
      setSuggestions(pendingRels);
    } catch (e) {
      console.error('Failed to load relationships from API:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Sync edit/create form state
  useEffect(() => {
    if (viewMode === 'edit' && selectedRelationship) {
      setParentAssetId(selectedRelationship.parentAssetId);
      setChildAssetId(selectedRelationship.childAssetId);
      setRelationshipType(selectedRelationship.relationshipType);
      setConfidence(selectedRelationship.confidence);
      setFormError('');
    } else if (viewMode === 'add') {
      setParentAssetId(assets[0]?.id || '');
      setChildAssetId(assets[1]?.id || '');
      setRelationshipType('parent-child');
      setConfidence(100);
      setFormError('');
    }
  }, [viewMode, selectedRelationship, assets]);

  // Helper getters for asset info
  const getAssetDetails = (assetId: string) => {
    return assets.find((a) => a.id === assetId);
  };

  const getAssetName = (assetId: string) => {
    const asset = getAssetDetails(assetId);
    return asset?.name || 'Unknown Asset';
  };

  const getAssetCategory = (assetId: string) => {
    const asset = getAssetDetails(assetId);
    return asset?.category || 'General Asset';
  };

  // Submit CRUD changes
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentAssetId || !childAssetId) {
      setFormError('Please select both a parent and a child asset.');
      return;
    }
    if (parentAssetId === childAssetId) {
      setFormError('An asset cannot establish a relationship with itself.');
      return;
    }

    setIsSaving(true);
    setFormError('');

    const payload = {
      parentAssetId,
      childAssetId,
      relationshipType,
      confidence,
      aiSuggested: viewMode === 'edit' ? selectedRelationship?.aiSuggested : false,
      status: 'active',
    };

    try {
      if (viewMode === 'add') {
        await api.relationships.create(payload);
      } else if (viewMode === 'edit' && selectedRelationship) {
        await api.relationships.update(selectedRelationship.id, payload);
      }
      await loadData();
      setViewMode('list');
      setSelectedRelationship(null);
    } catch (err: any) {
      setFormError(err.message || 'Operation failed. Please verify asset IDs.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete relationships
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this relationship? This cannot be undone.')) {
      try {
        await api.relationships.delete(id);
        await loadData();
        setViewMode('list');
        setSelectedRelationship(null);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Accept/Reject AI Suggestions
  const handleAcceptSuggestion = async (id: string) => {
    try {
      await api.ai.accept(id);
      await loadData();
    } catch (e) {
      console.error('Failed to accept AI suggestion:', e);
    }
  };

  const handleRejectSuggestion = async (id: string) => {
    try {
      await api.ai.reject(id);
      await loadData();
    } catch (e) {
      console.error('Failed to reject AI suggestion:', e);
    }
  };

  // Filter calculations
  const filteredRelationships = useMemo(() => {
    return relationships.filter((rel) => {
      const parentName = getAssetName(rel.parentAssetId).toLowerCase();
      const childName = getAssetName(rel.childAssetId).toLowerCase();
      const matchesSearch =
        parentName.includes(searchQuery.toLowerCase()) ||
        childName.includes(searchQuery.toLowerCase());
      
      const matchesType = typeFilter === 'all' || rel.relationshipType === typeFilter;
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'parent-child' && rel.relationshipType === 'parent-child') ||
        (activeTab === 'dependency' && rel.relationshipType === 'dependency');

      return matchesSearch && matchesType && matchesTab;
    });
  }, [relationships, searchQuery, typeFilter, activeTab, assets]);

  // Badge styler
  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      'parent-child': 'bg-blue-50 text-blue-700 border-blue-200/50',
      dependency: 'bg-violet-50 text-violet-700 border-violet-200/50',
      group: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
    };
    return (
      <Badge className={`${colors[type] || 'bg-slate-50 text-slate-700'} border font-medium px-2 py-0.5 hover:bg-transparent shadow-none`}>
        {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
      </Badge>
    );
  };

  const getConfidenceBadge = (conf: number) => {
    if (conf >= 90) return <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50 shadow-none font-semibold">High ({conf}%)</Badge>;
    if (conf >= 70) return <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50 shadow-none font-medium">Medium ({conf}%)</Badge>;
    return <Badge className="bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-50 shadow-none font-normal">Low ({conf}%)</Badge>;
  };

  const handleView = (rel: Relationship) => {
    setSelectedRelationship(rel);
    setViewMode('view');
  };

  const handleEdit = (rel: Relationship) => {
    setSelectedRelationship(rel);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedRelationship(null);
    setViewMode('add');
  };

  const handleBack = () => {
    setSelectedRelationship(null);
    setViewMode('list');
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium">Loading relationships from AI registry...</p>
      </div>
    );
  }

  // LIST VIEW
  if (viewMode === 'list') {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">AI Active Asset Relationships</h1>
            <p className="text-slate-500 mt-1">Manage parent-child architectures and dependency pipelines with real-time AI suggestions</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={loadData}
              title="Refresh Registry"
              className="bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50"
            >
              <RotateCw className="w-4 h-4" />
            </Button>
            {canEdit && (
              <Button onClick={handleAdd} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-sm">
                <Plus className="w-4 h-4" />
                Create Relationship
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/80">Total Relationships</p>
                  <p className="text-2xl font-bold mt-1">{relationships.length}</p>
                </div>
                <Network className="w-8 h-8 text-white/35" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Parent-Child</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {relationships.filter((r) => r.relationshipType === 'parent-child').length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50">
                  <GitBranch className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Dependencies</p>
                  <p className="text-2xl font-bold text-violet-600 mt-1">
                    {relationships.filter((r) => r.relationshipType === 'dependency').length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-violet-50">
                  <Link2 className="w-5 h-5 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">AI Suggested</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{suggestions.length}</p>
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
                  placeholder="Search relationships by parent or child name..."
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
                  <SelectItem value="parent-child">Parent-Child</SelectItem>
                  <SelectItem value="dependency">Dependency</SelectItem>
                  <SelectItem value="group">Group</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs Control */}
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="all">All Relationships ({filteredRelationships.length})</TabsTrigger>
            <TabsTrigger value="parent-child">Parent-Child ({relationships.filter(r => r.relationshipType === 'parent-child').length})</TabsTrigger>
            <TabsTrigger value="dependency">Dependencies ({relationships.filter(r => r.relationshipType === 'dependency').length})</TabsTrigger>
            <TabsTrigger value="ai-suggested" className="relative">
              AI Suggested Relationships
              {suggestions.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-white animate-pulse">
                  {suggestions.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ACTIVE RELATIONSHIPS LIST */}
          <TabsContent value="all" className="space-y-4">
            {filteredRelationships.length === 0 ? (
              <Card className="border-0 shadow-sm p-8 text-center bg-white">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <Network className="w-6 h-6 text-slate-400" />
                </div>
                <h3 className="font-semibold text-slate-800 text-lg">No relationships found</h3>
                <p className="text-slate-500 text-sm mt-1">Try resetting filters or create a new custom relationship linking two assets.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredRelationships.map((rel) => (
                  <Card key={rel.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                          <Network className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            {getTypeBadge(rel.relationshipType)}
                            {getConfidenceBadge(rel.confidence)}
                            {rel.aiSuggested && (
                              <Badge className="bg-amber-50 text-amber-700 border border-amber-200/50 hover:bg-amber-50 shadow-none font-medium">
                                <Sparkles className="w-3 h-3 mr-1" />
                                AI Suggested
                              </Badge>
                            )}
                          </div>
                          
                          {/* Relationship Visualization Card */}
                          <div className="flex items-center gap-2 my-3">
                            <div className="flex-1 p-2 bg-slate-50 rounded-lg border border-slate-100 truncate">
                              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Parent Asset</p>
                              <p className="font-medium text-slate-900 text-sm truncate">{getAssetName(rel.parentAssetId)}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0 animate-pulse" />
                            <div className="flex-1 p-2 bg-slate-50 rounded-lg border border-slate-100 truncate">
                              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Child Asset</p>
                              <p className="font-medium text-slate-900 text-sm truncate">{getAssetName(rel.childAssetId)}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <span className="text-xs text-slate-400 font-mono">ID: {rel.id.substring(0, 8)}</span>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="sm" onClick={() => handleView(rel)} className="text-slate-600 hover:text-blue-600">
                                <Eye className="w-3.5 h-3.5 mr-1" />
                                View Details
                              </Button>
                              {canEdit && (
                                <>
                                  <Button variant="ghost" size="sm" onClick={() => handleEdit(rel)} className="text-slate-600 hover:text-indigo-600">
                                    <Edit2 className="w-3.5 h-3.5 mr-1" />
                                    Edit
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(rel.id)} className="text-red-500 hover:text-red-700">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* AI SUGGESTED RELATIONSHIPS TAB */}
          <TabsContent value="ai-suggested" className="space-y-4">
            {suggestions.length === 0 ? (
              <Card className="border-0 shadow-sm p-8 text-center bg-white">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="font-semibold text-slate-800 text-lg">System is in full compliance</h3>
                <p className="text-slate-500 text-sm mt-1">The AI engine did not flag any unmapped parent-child gaps or hidden operational linkages.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {suggestions.map((sug) => (
                  <Card key={sug.id} className="border-2 border-dashed border-amber-200 bg-amber-50/15 shadow-sm">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 shadow-none border-0">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Suggested Relationship Linkage
                        </Badge>
                        <span className="text-xs font-bold text-emerald-600 font-mono">Confidence: {sug.confidence}%</span>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 pt-0">
                      <div className="flex items-center gap-3 my-3">
                        <div className="flex-1 p-2.5 bg-white rounded-lg shadow-sm border border-slate-200/50 truncate">
                          <p className="text-[10px] font-semibold text-slate-400 mb-0.5">Parent Asset</p>
                          <p className="font-bold text-slate-800 text-sm truncate">{sug.assetName}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-amber-500 flex-shrink-0 animate-bounce" />
                        <div className="flex-1 p-2.5 bg-white rounded-lg shadow-sm border border-slate-200/50 truncate">
                          <p className="text-[10px] font-semibold text-slate-400 mb-0.5">Child Asset (Related)</p>
                          <p className="font-bold text-slate-800 text-sm truncate">{sug.relatedAssetName}</p>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-white border border-amber-200/50 text-slate-600 text-xs mb-4">
                        <p className="font-semibold text-slate-700 flex items-center gap-1 mb-1">
                          <Info className="w-3.5 h-3.5 text-amber-500" />
                          AI Diagnostics Summary
                        </p>
                        {sug.reason}
                      </div>

                      {canEdit && (
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleRejectSuggestion(sug.id)} className="text-rose-600 border-rose-200 hover:bg-rose-50">
                            Dismiss Suggestion
                          </Button>
                          <Button size="sm" onClick={() => handleAcceptSuggestion(sug.id)} className="bg-amber-500 hover:bg-amber-600 text-white gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Accept & Map Relationship
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // VIEW MODE WITH DUAL ASSET COMPONENT COMPARISON
  if (viewMode === 'view' && selectedRelationship) {
    const parentDetails = getAssetDetails(selectedRelationship.parentAssetId);
    const childDetails = getAssetDetails(selectedRelationship.childAssetId);

    return (
      <div className="space-y-6 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2 text-slate-600 hover:text-slate-900 bg-white border shadow-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Relationships
          </Button>
        </div>

        {/* Dynamic Interactive Flow Diagram */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-2 border-b">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle className="text-xl">Relationship Visual Flow Architecture</CardTitle>
                <CardDescription>Dynamic topological visualization of the active parent-child pipeline</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {getTypeBadge(selectedRelationship.relationshipType)}
                {getConfidenceBadge(selectedRelationship.confidence)}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {/* Dark glassmorphic tree diagram */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 relative overflow-hidden shadow-inner flex flex-col md:flex-row items-center justify-between gap-6">
              
              {/* Parent Asset Node */}
              <div className="flex-1 w-full flex flex-col items-center bg-slate-800/80 border border-slate-700/50 rounded-xl p-5 hover:border-blue-500/50 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-3">
                  <GitBranch className="w-6 h-6 text-blue-400" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Parent Asset</span>
                <h4 className="text-base font-bold text-slate-100 mt-2 text-center truncate w-full">{selectedRelationship.parentAssetName}</h4>
                <p className="text-xs text-slate-400 mt-1 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-700/30">
                  {getAssetCategory(selectedRelationship.parentAssetId)}
                </p>
              </div>

              {/* Pulsing Inter-Connector Line */}
              <div className="flex flex-col items-center gap-2 px-5 py-3 bg-slate-800/40 rounded-xl border border-slate-700/40 text-center min-w-[150px]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <span className="text-[10px] font-mono font-medium text-slate-300 uppercase tracking-widest">
                    {selectedRelationship.relationshipType}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="h-0.5 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-pulse" />
                  <ArrowRight className="w-4 h-4 text-indigo-400 animate-pulse" />
                  <div className="h-0.5 w-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse" />
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold mt-1">
                  Operational Linkage Active
                </span>
              </div>

              {/* Child Asset Node */}
              <div className="flex-1 w-full flex flex-col items-center bg-slate-800/80 border border-slate-700/50 rounded-xl p-5 hover:border-purple-500/50 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-3">
                  <Layers className="w-6 h-6 text-purple-400" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">Child Asset</span>
                <h4 className="text-base font-bold text-slate-100 mt-2 text-center truncate w-full">{selectedRelationship.childAssetName}</h4>
                <p className="text-xs text-slate-400 mt-1 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-700/30">
                  {getAssetCategory(selectedRelationship.childAssetId)}
                </p>
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Detailed Side-by-Side Asset drawer comparisons */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* PARENT ASSET DETAIL DRAWER */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3 border-b bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-500" />
                <CardTitle className="text-base font-bold">Parent Node: {selectedRelationship.parentAssetName}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {parentDetails ? (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Serial Number</span>
                    <span className="font-mono text-slate-800 font-medium">{parentDetails.serialNumber || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Asset Status</span>
                    <Badge variant={parentDetails.status === 'active' ? 'default' : 'secondary'} className="mt-0.5 capitalize shadow-none">
                      {parentDetails.status}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Department</span>
                    <span className="text-slate-800 font-medium">{parentDetails.department || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Appraisal Value</span>
                    <span className="font-bold text-emerald-600 flex items-center">
                      <DollarSign className="w-3.5 h-3.5 -mr-0.5" />
                      {parentDetails.value ? parentDetails.value.toLocaleString() : '0'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Geographical Pinned Location</span>
                    {parentDetails.lat ? (
                      <span className="flex items-center text-slate-800 mt-0.5 font-medium">
                        <MapPin className="w-4 h-4 text-blue-500 mr-1" />
                        Lat: {parentDetails.lat.toFixed(4)}, Lng: {parentDetails.lng.toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">No GIS marker registered.</span>
                    )}
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Functional Description</span>
                    <p className="text-xs text-slate-600 mt-1 italic border-l-2 border-slate-200 pl-2 leading-relaxed">
                      {parentDetails.description || 'No descriptive registers recorded.'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center">No metadata available for this parent ID.</p>
              )}
            </CardContent>
          </Card>

          {/* CHILD ASSET DETAIL DRAWER */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3 border-b bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-500" />
                <CardTitle className="text-base font-bold">Child Node: {selectedRelationship.childAssetName}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {childDetails ? (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Serial Number</span>
                    <span className="font-mono text-slate-800 font-medium">{childDetails.serialNumber || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Asset Status</span>
                    <Badge variant={childDetails.status === 'active' ? 'default' : 'secondary'} className="mt-0.5 capitalize shadow-none">
                      {childDetails.status}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Department</span>
                    <span className="text-slate-800 font-medium">{childDetails.department || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Appraisal Value</span>
                    <span className="font-bold text-emerald-600 flex items-center">
                      <DollarSign className="w-3.5 h-3.5 -mr-0.5" />
                      {childDetails.value ? childDetails.value.toLocaleString() : '0'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Geographical Pinned Location</span>
                    {childDetails.lat ? (
                      <span className="flex items-center text-slate-800 mt-0.5 font-medium">
                        <MapPin className="w-4 h-4 text-purple-500 mr-1" />
                        Lat: {childDetails.lat.toFixed(4)}, Lng: {childDetails.lng.toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">No GIS marker registered.</span>
                    )}
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-xs uppercase font-semibold">Functional Description</span>
                    <p className="text-xs text-slate-600 mt-1 italic border-l-2 border-slate-200 pl-2 leading-relaxed">
                      {childDetails.description || 'No descriptive registers recorded.'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center">No metadata available for this child ID.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* AI Diagnostics Engine Output */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <CardTitle className="text-base font-bold">AI Operational Security Diagnostics</CardTitle>
            </div>
            <CardDescription>Cascading risk analysis calculated by the AI engine</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 p-4 rounded-xl border border-blue-100 bg-blue-50/20">
              <Activity className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="font-semibold text-slate-800 text-sm">Operational Interdependency Verified</h5>
                <p className="text-xs text-slate-500 mt-1">
                  The AI models verified that {selectedRelationship.childAssetName} executes sub-tasks belonging to {selectedRelationship.parentAssetName}. 
                  A failure on the parent node triggers automated warnings on the child node within {selectedRelationship.confidence}% accuracy threshold levels.
                </p>
              </div>
            </div>

            {selectedRelationship.relationshipType === 'dependency' && (
              <div className="flex gap-4 p-4 rounded-xl border border-rose-100 bg-rose-50/20">
                <ShieldAlert className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-semibold text-slate-800 text-sm">Cascading Outage Risk: Critical Downstream Segment</h5>
                  <p className="text-xs text-slate-500 mt-1">
                    This relationship represents a dependency link. If the parent asset ({selectedRelationship.parentAssetName}) undergoes critical hardware fault 
                    or service downtime, {selectedRelationship.childAssetName} will experience degraded performance. Dual redundancy clustering is highly advised.
                  </p>
                </div>
              </div>
            )}

            {canEdit && (
              <div className="flex gap-3 pt-6 border-t">
                <Button onClick={() => handleEdit(selectedRelationship)} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm font-medium">
                  <Edit2 className="w-4 h-4" />
                  Edit Relationship Configuration
                </Button>
                <Button variant="outline" onClick={() => handleDelete(selectedRelationship.id)} className="gap-2 text-rose-600 hover:text-rose-700 border-rose-200 hover:bg-rose-50">
                  <Trash2 className="w-4 h-4" />
                  Delete Relationship
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // EDIT/ADD MODE FORM
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleBack} className="gap-2 text-slate-600 hover:text-slate-900 bg-white border shadow-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Relationships
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="border-b">
          <CardTitle className="text-xl">
            {viewMode === 'add' ? 'Create New Relationship Linkage' : 'Edit Relationship Linkage'}
          </CardTitle>
          <CardDescription>
            {viewMode === 'add' ? 'Define a new parent-child or dependency linkage between two SQL database assets' : 'Modify the configuration parameter values'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs flex items-start gap-2.5 font-medium">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Select Parent Asset */}
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Parent Asset *</Label>
                <Select value={parentAssetId} onValueChange={setParentAssetId}>
                  <SelectTrigger className="bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Select parent asset" />
                  </SelectTrigger>
                  <SelectContent>
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.name} ({asset.serialNumber || 'No S/N'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-slate-400 italic">The controlling, source, or parent node in the logical pipeline.</p>
              </div>

              {/* Select Child Asset */}
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Child Asset *</Label>
                <Select value={childAssetId} onValueChange={setChildAssetId}>
                  <SelectTrigger className="bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Select child asset" />
                  </SelectTrigger>
                  <SelectContent>
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.name} ({asset.serialNumber || 'No S/N'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-slate-400 italic">The dependent, secondary, or child node in the logical pipeline.</p>
              </div>

              {/* Relationship Type */}
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Relationship Type *</Label>
                <Select value={relationshipType} onValueChange={setRelationshipType}>
                  <SelectTrigger className="bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent-child">Parent-Child (Logical)</SelectItem>
                    <SelectItem value="dependency">Dependency (Functional)</SelectItem>
                    <SelectItem value="group">Group (Administrative)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-slate-400 italic">Defines how failure states or properties bubble across elements.</p>
              </div>
            </div>

            {/* Confidence Slider */}
            <div className="p-4 rounded-xl border bg-slate-50/50 space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-slate-700 font-semibold">Confidence Level (%)</Label>
                <span className="text-sm font-bold text-blue-600">{confidence}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={confidence}
                onChange={(e) => setConfidence(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-400">Specifies the statistical confidence score. Manually registered entries default to 100%.</p>
            </div>

            {/* AI Co-Pilot Alert */}
            <div className="p-4 bg-violet-50 rounded-xl border border-violet-100 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-violet-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-violet-900 text-sm">Real-time Topology Verification Active</p>
                <p className="text-xs text-violet-600 mt-1 leading-relaxed">
                  Upon saving, the AI Co-Pilot automatically processes geocoding coordinates, department indices, and circular cycle alerts 
                  to audit operational vulnerability risks and calculate failover paths.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={handleBack} className="border-slate-200 text-slate-700">
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm font-medium">
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving Linkage...
                  </>
                ) : (
                  <>
                    {viewMode === 'add' ? 'Create Linkage' : 'Save Linkage Configuration'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
