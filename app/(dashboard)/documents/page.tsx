'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { mockAssets } from '@/lib/mock-data';
import type { Document } from '@/lib/types';
import { DocumentPreviewPanel } from '@/components/documents/document-preview-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  FileText,
  Search,
  Download,
  Eye,
  Edit2,
  Trash2,
  Upload,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FilePlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ViewMode = 'list' | 'edit' | 'add';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<Document['type']>('warranty');
  const [uploadAssetId, setUploadAssetId] = useState(mockAssets[0]?.id ?? '');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await api.documents.list();
      setDocuments(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const filteredDocuments = documents.filter((doc) => {
    const tabType = activeTab === 'all' ? typeFilter : activeTab;
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = tabType === 'all' || doc.type === tabType;
    return matchesSearch && matchesType;
  });

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      warranty: 'bg-emerald-100 text-emerald-700',
      invoice: 'bg-blue-100 text-blue-700',
      maintenance: 'bg-amber-100 text-amber-700',
      audit: 'bg-violet-100 text-violet-700',
      disposal: 'bg-red-100 text-red-700',
      insurance: 'bg-cyan-100 text-cyan-700',
    };
    return (
      <Badge className={`${colors[type] || 'bg-slate-100 text-slate-700'} hover:${colors[type] || 'bg-slate-100'}`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  const getAssetName = (assetId: string) =>
    mockAssets.find((a) => a.id === assetId)?.name || 'Unknown Asset';

  const handleSelect = (doc: Document) => setSelectedDocument(doc);

  const handleEdit = (doc: Document) => {
    setSelectedDocument(doc);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedDocument(null);
    setUploadFile(null);
    setViewMode('add');
  };

  const handleBack = () => {
    setSelectedDocument(null);
    setUploadFile(null);
    setViewMode('list');
  };

  const handleFile = useCallback((file: File) => {
    setUploadFile(file);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!uploadFile) return;

    const form = e.currentTarget;
    const formD = new FormData(form);
    const name = (formD.get('name') as string) || uploadFile.name;
    const expiry = formD.get('expiry') as string;

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('name', name);
    formData.append('type', uploadType);
    formData.append('asset_id', uploadAssetId);
    if (expiry) formData.append('expiry_date', expiry);

    try {
      const res = await api.documents.upload(formData);
      setSelectedDocument(res.data);
      await loadDocuments();
      setUploadFile(null);
      setViewMode('list');
    } catch {
      setUploadError('Upload failed. Is the API server running?');
    }
  };

  if (viewMode === 'add' || viewMode === 'edit') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Documents
          </Button>
        </div>

        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="border-b">
            <CardTitle className="text-xl">
              {viewMode === 'add' ? 'Upload New Document' : 'Edit Document'}
            </CardTitle>
            <CardDescription>
              {viewMode === 'add'
                ? 'Upload a file — it will appear in the preview panel immediately'
                : `Editing: ${selectedDocument?.name}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form className="space-y-8" onSubmit={viewMode === 'add' ? handleUploadSubmit : undefined}>
              {viewMode === 'add' && (
                <div
                  className={cn(
                    'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
                    isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-400'
                  )}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.html,.txt"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFile(file);
                    }}
                  />
                  <div className="w-16 h-16 mx-auto bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                    <FilePlus className="w-8 h-8 text-blue-600" />
                  </div>
                  {uploadFile ? (
                    <>
                      <p className="font-medium text-slate-900">{uploadFile.name}</p>
                      <p className="text-sm text-slate-500 mt-1">
                        {(uploadFile.size / 1024).toFixed(1)} KB · Click to change
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-slate-900">Drag and drop your file here</p>
                      <p className="text-sm text-slate-500 mt-1">PDF, images, or HTML — click to browse</p>
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Document Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Enter document name"
                    defaultValue={selectedDocument?.name || uploadFile?.name || ''}
                    className="bg-slate-50 border-slate-200"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Document Type *</Label>
                  <Select value={uploadType} onValueChange={(v) => setUploadType(v as Document['type'])}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="warranty">Warranty</SelectItem>
                      <SelectItem value="invoice">Invoice</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="insurance">Insurance</SelectItem>
                      <SelectItem value="audit">Audit</SelectItem>
                      <SelectItem value="disposal">Disposal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assetId">Related Asset *</Label>
                  <Select value={uploadAssetId} onValueChange={setUploadAssetId}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select asset" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockAssets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id}>{asset.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    name="expiry"
                    type="date"
                    defaultValue={
                      selectedDocument?.expiryDate
                        ? selectedDocument.expiryDate.split('T')[0]
                        : ''
                    }
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
              </div>

              <div className="p-4 bg-violet-50 rounded-xl border border-violet-100">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-violet-600" />
                  <div>
                    <p className="font-medium text-violet-900">AI Classification Enabled</p>
                    <p className="text-sm text-violet-600">Documents are auto-classified and previewed on upload</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={handleBack}>Cancel</Button>
                <Button
                  type="submit"
                  disabled={viewMode === 'add' && !uploadFile}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {viewMode === 'add' ? 'Upload Document' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Document Management</h1>
          <p className="text-slate-500 mt-1">Upload, preview, and manage asset documents on one page</p>
        </div>
        <Button onClick={handleAdd} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
          <Upload className="w-4 h-4" />
          Upload Document
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Documents</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{documents.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">AI Classified</p>
                <p className="text-2xl font-bold text-violet-600 mt-1">
                  {documents.filter((d) => d.aiClassified).length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-violet-50">
                <Sparkles className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Valid Documents</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">
                  {documents.filter((d) => d.status === 'active').length}
                </p>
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
                <p className="text-sm text-slate-500">Expired</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {documents.filter((d) => d.status === 'expired').length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-red-50">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search documents..."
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
                <SelectItem value="warranty">Warranty</SelectItem>
                <SelectItem value="invoice">Invoice</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="insurance">Insurance</SelectItem>
                <SelectItem value="audit">Audit</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className={cn('grid gap-6', selectedDocument ? 'lg:grid-cols-12' : 'grid-cols-1')}>
        <div className={cn(selectedDocument ? 'lg:col-span-7 space-y-4' : 'space-y-4')}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="bg-white border shadow-sm">
              <TabsTrigger value="all">All Documents</TabsTrigger>
              <TabsTrigger value="warranty">Warranties</TabsTrigger>
              <TabsTrigger value="invoice">Invoices</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            </TabsList>

            {['all', 'warranty', 'invoice', 'maintenance'].map((tab) => (
              <TabsContent key={tab} value={tab}>
                <Card className="border-0 shadow-sm bg-white overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50">
                        <TableHead className="font-semibold">Document</TableHead>
                        <TableHead className="font-semibold">Type</TableHead>
                        <TableHead className="font-semibold">Asset</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDocuments.map((doc) => (
                        <TableRow
                          key={doc.id}
                          className={cn(
                            'cursor-pointer hover:bg-blue-50/50 transition-colors',
                            selectedDocument?.id === doc.id && 'bg-blue-50/80 ring-1 ring-inset ring-blue-200'
                          )}
                          onClick={() => handleSelect(doc)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-medium text-slate-900">{doc.name}</p>
                                <p className="text-xs text-slate-500">{doc.filePath}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getTypeBadge(doc.type)}</TableCell>
                          <TableCell className="text-slate-600">{getAssetName(doc.assetId ?? '')}</TableCell>
                          <TableCell>
                            {doc.status === 'expired' ? (
                              <Badge variant="destructive">Expired</Badge>
                            ) : (
                              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Active</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSelect(doc)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(doc)}>
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500"
                                onClick={async () => {
                                  await api.documents.delete(doc.id);
                                  if (selectedDocument?.id === doc.id) setSelectedDocument(null);
                                  await loadDocuments();
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {selectedDocument && (
          <div className="lg:col-span-5 lg:sticky lg:top-6 lg:self-start">
            <DocumentPreviewPanel
              document={selectedDocument}
              onClose={() => setSelectedDocument(null)}
              onEdit={handleEdit}
              getAssetName={getAssetName}
              getTypeBadge={getTypeBadge}
            />
          </div>
        )}
      </div>

      {!selectedDocument && filteredDocuments.length > 0 && (
        <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
          <CardContent className="py-10 text-center text-slate-500">
            <Eye className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Select a document to preview it here</p>
            <p className="text-sm mt-1">Full document view appears alongside the list — no page navigation needed</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
