'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Cpu,
  Plus,
  Play,
  Pause,
  Settings,
  TrendingUp,
  Activity,
  Zap,
  ArrowLeft,
  BarChart3,
  RefreshCw,
  Search,
} from 'lucide-react';

type ViewMode = 'list' | 'view' | 'edit' | 'add';

interface AIModel {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'training' | 'paused' | 'error';
  accuracy: number;
  lastTrained: Date;
  tasksProcessed: number;
  description: string;
}

const mockModels: AIModel[] = [
  {
    id: 'model-1',
    name: 'Image Enhancer',
    type: 'Image Processing',
    status: 'active',
    accuracy: 95,
    lastTrained: new Date('2024-05-10'),
    tasksProcessed: 2847,
    description: 'Enhances image quality and resolution using deep learning',
  },
  {
    id: 'model-2',
    name: 'E&D Robot',
    type: 'Automation',
    status: 'active',
    accuracy: 92,
    lastTrained: new Date('2024-05-08'),
    tasksProcessed: 1563,
    description: 'Automated data extraction and document processing',
  },
  {
    id: 'model-3',
    name: 'Nature Landscape',
    type: '3D Generator',
    status: 'training',
    accuracy: 87,
    lastTrained: new Date('2024-05-12'),
    tasksProcessed: 892,
    description: 'Generates 3D landscape models from 2D images',
  },
  {
    id: 'model-4',
    name: 'Text Robot Creator',
    type: 'Text Generation',
    status: 'active',
    accuracy: 94,
    lastTrained: new Date('2024-05-11'),
    tasksProcessed: 3421,
    description: 'Creates and enhances text content using NLP',
  },
  {
    id: 'model-5',
    name: 'Relationship Detector',
    type: 'Analysis',
    status: 'active',
    accuracy: 89,
    lastTrained: new Date('2024-05-09'),
    tasksProcessed: 1876,
    description: 'Detects relationships between assets using AI',
  },
  {
    id: 'model-6',
    name: 'Document Classifier',
    type: 'Classification',
    status: 'paused',
    accuracy: 96,
    lastTrained: new Date('2024-05-07'),
    tasksProcessed: 4532,
    description: 'Classifies documents using OCR and NLP',
  },
];

export default function AIModelsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredModels = mockModels.filter((model) => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || model.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const types = [...new Set(mockModels.map((m) => m.type))];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Active</Badge>;
      case 'training':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Training</Badge>;
      case 'paused':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Paused</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Error</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleView = (model: AIModel) => {
    setSelectedModel(model);
    setViewMode('view');
  };

  const handleEdit = (model: AIModel) => {
    setSelectedModel(model);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedModel(null);
    setViewMode('add');
  };

  const handleBack = () => {
    setSelectedModel(null);
    setViewMode('list');
  };

  // List View
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Model Management</h1>
            <p className="text-slate-500 mt-1">Manage and monitor your AI models</p>
          </div>
          <Button onClick={handleAdd} className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
            <Plus className="w-4 h-4" />
            Add Model
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Models</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{mockModels.length}</p>
                </div>
                <div className="p-3 rounded-xl bg-violet-50">
                  <Cpu className="w-6 h-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Active Models</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {mockModels.filter((m) => m.status === 'active').length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50">
                  <Activity className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Avg Accuracy</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {Math.round(mockModels.reduce((acc, m) => acc + m.accuracy, 0) / mockModels.length)}%
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Tasks Processed</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {mockModels.reduce((acc, m) => acc + m.tasksProcessed, 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50">
                  <Zap className="w-6 h-6 text-amber-600" />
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
                  placeholder="Search models..."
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
                  {types.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="all">All Models</TabsTrigger>
            <TabsTrigger value="fragmentation">Fragmentation</TabsTrigger>
            <TabsTrigger value="text">Text Generation</TabsTrigger>
            <TabsTrigger value="3d">3D Creator</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredModels.map((model) => (
                <Card key={model.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow overflow-hidden">
                  <div className="h-32 bg-gradient-to-br from-violet-500 to-purple-600 relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
                    <div className="absolute top-4 right-4">
                      {getStatusBadge(model.status)}
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                        <Cpu className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-slate-900">{model.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{model.type}</Badge>
                      <span className="text-xs text-slate-500">v2.{Math.floor(Math.random() * 9)}</span>
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Accuracy</span>
                        <span className="font-semibold text-slate-900">{model.accuracy}%</span>
                      </div>
                      <Progress value={model.accuracy} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <Button variant="ghost" size="sm" onClick={() => handleView(model)} className="text-blue-600">
                        View Details
                      </Button>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {model.status === 'active' ? (
                            <Pause className="w-4 h-4 text-slate-500" />
                          ) : (
                            <Play className="w-4 h-4 text-slate-500" />
                          )}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(model)}>
                          <Settings className="w-4 h-4 text-slate-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // View Mode
  if (viewMode === 'view' && selectedModel) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Models
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Cpu className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-white">{selectedModel.name}</CardTitle>
                  <CardDescription className="text-white/80">{selectedModel.type}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedModel.status)}</div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Accuracy</Label>
                    <p className="font-bold text-2xl text-slate-900 mt-1">{selectedModel.accuracy}%</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Last Trained</Label>
                    <p className="font-medium text-slate-900 mt-1">{selectedModel.lastTrained.toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Tasks Processed</Label>
                    <p className="font-bold text-2xl text-slate-900 mt-1">{selectedModel.tasksProcessed.toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Description</Label>
                    <p className="font-medium text-slate-900 mt-1">{selectedModel.description}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8 pt-6 border-t">
                <Button onClick={() => handleEdit(selectedModel)} className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                  <Settings className="w-4 h-4" />
                  Configure Model
                </Button>
                <Button variant="outline" className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Retrain Model
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {['Precision', 'Recall', 'F1 Score'].map((metric, i) => (
                  <div key={metric} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{metric}</span>
                      <span className="font-semibold text-slate-900">{90 + i * 2}%</span>
                    </div>
                    <Progress value={90 + i * 2} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Recent Tasks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {['Image Enhancement', 'Document Analysis', 'Relationship Detection'].map((task, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="text-sm text-slate-700">{task}</span>
                    <Badge variant="outline" className="text-xs">Completed</Badge>
                  </div>
                ))}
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
          Back to Models
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="border-b">
          <CardTitle className="text-xl">
            {viewMode === 'add' ? 'Add New AI Model' : 'Configure AI Model'}
          </CardTitle>
          <CardDescription>
            {viewMode === 'add' ? 'Configure a new AI model' : `Configuring: ${selectedModel?.name}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Model Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Model Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter model name"
                    defaultValue={selectedModel?.name || ''}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Model Type *</Label>
                  <Select defaultValue={selectedModel?.type || ''}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {types.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select defaultValue={selectedModel?.status || 'active'}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="training">Training</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Description</h3>
              <Textarea
                placeholder="Describe the model functionality..."
                defaultValue={selectedModel?.description || ''}
                className="bg-slate-50 border-slate-200 min-h-[120px]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={handleBack}>
                Cancel
              </Button>
              <Button type="submit" className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                {viewMode === 'add' ? 'Create Model' : 'Save Configuration'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
