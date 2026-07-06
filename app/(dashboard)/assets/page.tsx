'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { Asset } from '@/lib/types';
import { mockAssets } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  Search,
  Plus,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  Box,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowLeft,
  Loader2,
  MapPin,
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LocationPicker } from '@/components/gis/location-picker-loader';
import { QRCodeSVG } from 'qrcode.react';

type ViewMode = 'list' | 'view' | 'edit' | 'add';

export default function AssetsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');

  // Backend Assets & Departments State
  const [assets, setAssets] = useState<Asset[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string; assetCount: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form Fields State
  const [name, setName] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [category, setCategory] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('active');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [value, setValue] = useState<number>(0);
  const [salvageValue, setSalvageValue] = useState<number>(0);
  const [usefulLifeYears, setUsefulLifeYears] = useState<number>(5);
  const [depreciationMethod, setDepreciationMethod] = useState('straight-line');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [description, setDescription] = useState('');

  // Submit & Error State
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // 1. Fetch Assets (merged with Frontend mockAssets) and Departments
  const loadAssetsAndData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.assets.list();
      const apiAssets = res.data;

      // Merge mockAssets and API assets, removing duplicates by serial number or ID
      const merged: Asset[] = [...apiAssets];
      mockAssets.forEach((mock) => {
        const isDuplicate = merged.some(
          (a) => a.id === mock.id || a.serialNumber.toLowerCase() === mock.serialNumber.toLowerCase()
        );
        if (!isDuplicate) {
          const purchaseStr = mock.purchaseDate instanceof Date
            ? mock.purchaseDate.toISOString()
            : String(mock.purchaseDate);
          merged.push({
            ...mock,
            purchaseDate: purchaseStr,
            status: mock.status as any,
          });
        }
      });

      setAssets(merged);
    } catch (e) {
      console.error('Failed to load backend assets, falling back to mock assets:', e);
      // Fail-safe fallback to raw mock assets formatted correctly
      setAssets(
        mockAssets.map((mock) => ({
          ...mock,
          purchaseDate: mock.purchaseDate instanceof Date ? mock.purchaseDate.toISOString() : String(mock.purchaseDate),
          status: mock.status as any,
        }))
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDepartments = useCallback(async () => {
    try {
      const res = await api.assets.departments();
      setDepartments(res.data);
    } catch (e) {
      console.error('Failed to load departments:', e);
    }
  }, []);

  useEffect(() => {
    loadAssetsAndData();
    loadDepartments();
  }, [loadAssetsAndData, loadDepartments]);

  // Sync Form State when adding or editing
  useEffect(() => {
    if (viewMode === 'edit' && selectedAsset) {
      setName(selectedAsset.name || '');
      setSerialNumber(selectedAsset.serialNumber || '');
      setCategory(selectedAsset.category || '');
      setDepartment(selectedAsset.department || '');
      setStatus(selectedAsset.status || 'active');
      setPurchaseDate(selectedAsset.purchaseDate ? new Date(selectedAsset.purchaseDate).toISOString().split('T')[0] : '');
      setValue(selectedAsset.value || 0);
      setSalvageValue(selectedAsset.salvageValue || 0);
      setUsefulLifeYears(selectedAsset.usefulLifeYears || 5);
      setDepreciationMethod(selectedAsset.depreciationMethod || 'straight-line');
      setLat(selectedAsset.lat ?? null);
      setLng(selectedAsset.lng ?? null);
      setDescription(selectedAsset.description || '');
      setFormError('');
    } else if (viewMode === 'add') {
      setName('');
      setSerialNumber('');
      setCategory('IT Equipment');
      setDepartment('IT Department');
      setStatus('active');
      setPurchaseDate(new Date().toISOString().split('T')[0]);
      setValue(0);
      setSalvageValue(0);
      setUsefulLifeYears(5);
      setDepreciationMethod('straight-line');
      setLat(null);
      setLng(null);
      setDescription('');
      setFormError('');
    }
  }, [viewMode, selectedAsset]);

  // Derived Category Lists
  const categories = [
    'IT Equipment',
    'Vehicles',
    'Furniture',
    'Infrastructure',
    ...new Set(assets.map((a) => a.category)),
  ].filter((v, i, self) => self.indexOf(v) === i);

  // 2. Client-side buttery smooth search and filter
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || asset.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || asset.status === statusFilter;
    
    // Tab splits
    let matchesTab = true;
    if (activeTab === 'it') {
      matchesTab = asset.category.toLowerCase().includes('it') || asset.category.toLowerCase().includes('network') || asset.category.toLowerCase().includes('power');
    } else if (activeTab === 'vehicles') {
      matchesTab = asset.category.toLowerCase().includes('vehicle') || asset.category.toLowerCase().includes('car');
    } else if (activeTab === 'furniture') {
      matchesTab = asset.category.toLowerCase().includes('furniture') || asset.category.toLowerCase().includes('table');
    }

    return matchesSearch && matchesCategory && matchesStatus && matchesTab;
  });

  const handleView = (asset: Asset) => {
    setSelectedAsset(asset);
    setViewMode('view');
  };

  const handleEdit = (asset: Asset) => {
    setSelectedAsset(asset);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedAsset(null);
    setViewMode('add');
  };

  const handleBack = () => {
    setSelectedAsset(null);
    setViewMode('list');
  };

  // Submit Create or Update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError('');

    if (!name.trim() || !serialNumber.trim() || !category || !department) {
      setFormError('Please fill in all required fields marked with *');
      setIsSaving(false);
      return;
    }

    const payload: Partial<Asset> = {
      name,
      serialNumber,
      category,
      department,
      status: status as any,
      value: Number(value) || 0,
      purchaseDate: purchaseDate ? new Date(purchaseDate).toISOString() : undefined,
      lat: lat !== null ? Number(lat) : undefined,
      lng: lng !== null ? Number(lng) : undefined,
      description,
      salvageValue: Number(salvageValue) || 0,
      usefulLifeYears: Number(usefulLifeYears) || 5,
      depreciationMethod,
    };

    try {
      if (viewMode === 'add') {
        await api.assets.create(payload);
      } else if (viewMode === 'edit' && selectedAsset) {
        await api.assets.update(selectedAsset.id, payload);
      }
      await loadAssetsAndData();
      setViewMode('list');
      setSelectedAsset(null);
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'An error occurred while saving the asset.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      try {
        await api.assets.delete(id);
        await loadAssetsAndData();
        if (selectedAsset?.id === id) {
          setSelectedAsset(null);
          setViewMode('list');
        }
      } catch (e) {
        console.error('Failed to delete asset:', e);
        alert('Failed to delete asset. Please check network/permissions.');
      }
    }
  };

  // Download QR Code SVG
  const downloadQRCode = () => {
    const svgElement = document.getElementById('asset-qr-code');
    if (!svgElement) return;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `QR-${serialNumber || 'asset'}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // Print asset tags
  const printQRCode = () => {
    const qrSvg = document.getElementById('asset-qr-code')?.outerHTML || '';
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Asset Tag - ${name}</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              background: white;
              color: black;
            }
            .tag-card {
              border: 2px solid #6366f1;
              padding: 24px;
              border-radius: 16px;
              text-align: center;
              width: 320px;
              box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
            }
            .title { font-size: 22px; font-weight: bold; margin-bottom: 2px; color: #1e1b4b; }
            .serial { font-family: monospace; font-size: 13px; color: #4f46e5; margin-bottom: 18px; font-weight: 600; }
            .meta { font-size: 11px; margin-top: 18px; border-top: 1px dashed #cbd5e1; padding-top: 14px; text-align: left; }
            .meta-item { display: flex; justify-content: space-between; margin-bottom: 5px; color: #334155; }
            svg { width: 160px; height: 160px; }
            @media print {
              body { height: auto; }
              .tag-card { border: none; box-shadow: none; padding: 0; width: 100%; }
            }
          </style>
        </head>
        <body>
          <div class="tag-card">
            <div class="title">${name || 'Asset Tag'}</div>
            <div class="serial">S/N: ${serialNumber || 'N/A'}</div>
            <div style="display: flex; justify-content: center;">
              ${qrSvg}
            </div>
            <div class="meta">
              <div class="meta-item"><strong>Category:</strong> <span>${category || 'N/A'}</span></div>
              <div class="meta-item"><strong>Department:</strong> <span>${department || 'N/A'}</span></div>
              <div class="meta-item"><strong>Status:</strong> <span style="text-transform: capitalize;">${status}</span></div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getStatusBadge = (statusStr: string) => {
    switch (statusStr) {
      case 'active':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" />Active</Badge>;
      case 'maintenance':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100"><Clock className="w-3 h-3 mr-1" />Maintenance</Badge>;
      case 'disposed':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><AlertCircle className="w-3 h-3 mr-1" />Disposed</Badge>;
      case 'transferred':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100"><Box className="w-3 h-3 mr-1" />Transferred</Badge>;
      default:
        return <Badge variant="secondary">{statusStr}</Badge>;
    }
  };

  // =====================================
  // 1. LIST VIEW
  // =====================================
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Asset Library</h1>
            <p className="text-slate-500 mt-1">Manage and analyze your institutional assets</p>
          </div>
          <Button onClick={handleAdd} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
            <Plus className="w-4 h-4" />
            Add Asset
          </Button>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search assets by name or serial number..."
                  className="pl-10 bg-slate-50 border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="disposed">Disposed</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Asset Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="all">All Assets</TabsTrigger>
            <TabsTrigger value="it">IT Equipment</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="furniture">Furniture</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            <Card className="border-0 shadow-sm bg-white overflow-hidden">
              {isLoading ? (
                <div className="p-16 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  <p className="text-sm text-slate-500 font-medium">Loading assets from server database...</p>
                </div>
              ) : filteredAssets.length === 0 ? (
                <div className="p-16 text-center text-slate-500 text-sm">
                  No assets found. Click "Add Asset" to register one.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50">
                      <TableHead className="font-semibold">Asset</TableHead>
                      <TableHead className="font-semibold">Serial Number</TableHead>
                      <TableHead className="font-semibold">Category</TableHead>
                      <TableHead className="font-semibold">Department</TableHead>
                      <TableHead className="font-semibold">Value</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAssets.map((asset) => (
                      <TableRow key={asset.id} className="hover:bg-slate-50/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shrink-0">
                              <Box className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 truncate max-w-[200px]">{asset.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono">ID: {asset.id.substring(0, 8)}...</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-slate-600">{asset.serialNumber}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">{asset.category}</Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">{asset.department}</TableCell>
                        <TableCell className="font-semibold text-slate-900">
                          ${asset.value.toLocaleString()}
                        </TableCell>
                        <TableCell>{getStatusBadge(asset.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-blue-600" onClick={() => handleView(asset)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-amber-600" onClick={() => handleEdit(asset)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-600" onClick={() => handleDelete(asset.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // =====================================
  // 2. VIEW MODE
  // =====================================
  if (viewMode === 'view' && selectedAsset) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Assets
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main Info */}
          <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Box className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-white">{selectedAsset.name}</CardTitle>
                  <CardDescription className="text-white/80">Serial: {selectedAsset.serialNumber}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Category</Label>
                    <p className="font-medium text-slate-900 mt-1">{selectedAsset.category}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Department</Label>
                    <p className="font-medium text-slate-900 mt-1">{selectedAsset.department}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Purchase Date</Label>
                    <p className="font-medium text-slate-900 mt-1">
                      {selectedAsset.purchaseDate ? new Date(selectedAsset.purchaseDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  {selectedAsset.description && (
                    <div>
                      <Label className="text-slate-500 text-sm">Description</Label>
                      <p className="text-slate-700 text-sm mt-1 leading-relaxed">{selectedAsset.description}</p>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-500 text-sm">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedAsset.status)}</div>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Value</Label>
                    <p className="font-bold text-2xl text-slate-900 mt-1">${selectedAsset.value.toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-slate-500 text-sm">Coordinates (Latitude, Longitude)</Label>
                    <p className="font-medium font-mono text-slate-900 mt-1">
                      {selectedAsset.lat !== null && selectedAsset.lng !== null && selectedAsset.lat !== undefined && selectedAsset.lng !== undefined
                        ? `${Number(selectedAsset.lat).toFixed(6)}, ${Number(selectedAsset.lng).toFixed(6)}`
                        : 'Not geolocated'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Real Leaflet Static Visualizer Map for Viewing */}
              {selectedAsset.lat !== null && selectedAsset.lng !== null && selectedAsset.lat !== undefined && selectedAsset.lng !== undefined && (
                <div className="mt-6">
                  <Label className="text-slate-500 text-sm mb-2 block">Map Location</Label>
                  <div className="rounded-xl overflow-hidden border border-slate-200">
                    <LocationPicker
                      lat={Number(selectedAsset.lat)}
                      lng={Number(selectedAsset.lng)}
                      onChange={() => {}} // Disabled read-only map on view details
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-8 pt-6 border-t">
                <Button onClick={() => handleEdit(selectedAsset)} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  <Edit2 className="w-4 h-4" />
                  Edit Asset
                </Button>
                <Button variant="outline" onClick={() => handleDelete(selectedAsset.id)} className="gap-2 text-rose-600 hover:text-rose-700 border-rose-200 hover:bg-rose-50">
                  <Trash2 className="w-4 h-4" />
                  Delete Asset
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Side Panel */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            {/* Branded QR Tag Card */}
            <Card className="border-0 shadow-sm bg-white overflow-hidden">
              <CardHeader className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-200" />
                  Asset QR Tag
                </CardTitle>
                <CardDescription className="text-indigo-100">
                  Automatically generated tracking label
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 flex flex-col items-center gap-4">
                <div className="border-2 border-slate-100 p-5 rounded-2xl bg-slate-50 flex flex-col items-center gap-2 shadow-inner">
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    ID: {selectedAsset.id.substring(0, 8)}...
                  </span>
                  <QRCodeSVG
                    id="asset-qr-code"
                    value={`${window.location.origin}/assets/${selectedAsset.id}`}
                    size={160}
                    level="H"
                    includeMargin
                  />
                  <span className="text-xs font-bold text-slate-800 tracking-wide font-mono mt-1">
                    {selectedAsset.serialNumber}
                  </span>
                </div>
                <div className="flex gap-2 w-full">
                  <Button onClick={downloadQRCode} variant="outline" className="flex-1 gap-2 text-xs">
                    <Download className="w-3.5 h-3.5" />
                    Download SVG
                  </Button>
                  <Button onClick={printQRCode} className="flex-1 gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-xs text-white">
                    <Eye className="w-3.5 h-3.5" />
                    Print Label
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* AI Insights */}
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                    <Box className="w-4 h-4 text-violet-600" />
                  </div>
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-violet-50 rounded-lg border border-violet-100">
                  <p className="text-sm font-medium text-violet-900">Relationship Detected</p>
                  <p className="text-xs text-violet-600 mt-1">This asset may be part of Server Room infrastructure</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <p className="text-sm font-medium text-amber-900">Maintenance Suggested</p>
                  <p className="text-xs text-amber-600 mt-1">Based on usage patterns, maintenance recommended in 30 days</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // =====================================
  // 3. ADD / EDIT MODE
  // =====================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Assets
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="border-b">
          <CardTitle className="text-xl">
            {viewMode === 'add' ? 'Add New Asset' : 'Edit Asset'}
          </CardTitle>
          <CardDescription>
            {viewMode === 'add'
              ? 'Fill in the details to register a new asset'
              : `Editing: ${selectedAsset?.name}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {formError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {formError}
              </div>
            )}

            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Asset Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter asset name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serial">Serial Number *</Label>
                  <Input
                    id="serial"
                    placeholder="Enter serial number"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department *</Label>
                  <Select value={department} onValueChange={setDepartment}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.length > 0 ? (
                        departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="IT Department">IT Department</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="disposed">Disposed</SelectItem>
                      <SelectItem value="transferred">Transferred</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchase_date">Purchase Date *</Label>
                  <Input
                    id="purchase_date"
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Financial Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="value">Purchase Value ($) *</Label>
                  <Input
                    id="value"
                    type="number"
                    placeholder="0.00"
                    value={value || ''}
                    onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salvage">Salvage Value ($)</Label>
                  <Input
                    id="salvage"
                    type="number"
                    placeholder="0.00"
                    value={salvageValue || ''}
                    onChange={(e) => setSalvageValue(parseFloat(e.target.value) || 0)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="useful_life">Useful Life (Years)</Label>
                  <Input
                    id="useful_life"
                    type="number"
                    placeholder="5"
                    value={usefulLifeYears || ''}
                    onChange={(e) => setUsefulLifeYears(parseInt(e.target.value) || 5)}
                    className="bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="depreciation">Depreciation Method</Label>
                  <Select value={depreciationMethod} onValueChange={setDepreciationMethod}>
                    <SelectTrigger className="bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="straight-line">Straight Line</SelectItem>
                      <SelectItem value="declining-balance">Declining Balance</SelectItem>
                      <SelectItem value="sum-of-years">Sum of Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Location Information & Map Picker */}
            <div className="border-t pt-8">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Location & Coordinates</h3>
                <p className="text-slate-500 text-xs mt-0.5">Type an address to search or directly click on the map to pin/adjust your asset location.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat">Latitude</Label>
                    <Input
                      id="lat"
                      type="number"
                      step="any"
                      placeholder="e.g. -1.2921"
                      value={lat !== null ? lat : ''}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setLat(isNaN(v) ? null : v);
                      }}
                      className="bg-slate-50 border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lng">Longitude</Label>
                    <Input
                      id="lng"
                      type="number"
                      step="any"
                      placeholder="e.g. 36.8219"
                      value={lng !== null ? lng : ''}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setLng(isNaN(v) ? null : v);
                      }}
                      className="bg-slate-50 border-slate-200"
                    />
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Pinned Coordinates</span>
                    <span className="text-sm font-bold text-slate-700 font-mono">
                      {lat !== null && lng !== null ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : 'Not geolocated'}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="rounded-xl border p-1 bg-slate-50">
                    <LocationPicker
                      lat={lat}
                      lng={lng}
                      onChange={(newLat, newLng) => {
                        setLat(newLat);
                        setLng(newLng);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Automatically Generated QR Code & Visualization */}
            <div className="border-t pt-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Automatic Tracking Label</h3>
              
              <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col sm:flex-row items-center gap-6">
                <div className="border border-slate-200/60 p-4 rounded-xl bg-white flex flex-col items-center gap-1 shadow-sm shrink-0">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Live QR Tag</span>
                  <QRCodeSVG
                    id="asset-qr-code"
                    value={serialNumber ? `ASSET-SERIAL-${serialNumber}` : 'TEMPORARY-QR-CODE-HOLDER'}
                    size={120}
                    level="M"
                    includeMargin
                  />
                  <span className="text-[10px] font-bold text-slate-800 font-mono tracking-wider truncate max-w-[120px]">
                    {serialNumber || 'TYPE SERIAL...'}
                  </span>
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <h4 className="font-semibold text-slate-900 text-sm">Real-time QR Code Tracking Card</h4>
                  <p className="text-slate-500 text-xs leading-relaxed max-w-md">
                    The system automatically generates a vector SVG-based QR Code tracking label based on the asset's serial number. This enables instant lookup, compliance verification, and operations routing.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                    <Button type="button" variant="outline" size="sm" onClick={downloadQRCode} disabled={!serialNumber} className="text-xs h-8">
                      <Download className="w-3 h-3 mr-1" /> Download
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={printQRCode} disabled={!serialNumber} className="text-xs h-8">
                      <Eye className="w-3.5 h-3.5 mr-1" /> Print Label
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Additional Notes</h3>
              <Textarea
                placeholder="Enter any additional notes or description for this asset..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-slate-50 border-slate-200 min-h-[120px]"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={handleBack} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white min-w-[120px]">
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    {viewMode === 'add' ? 'Create Asset' : 'Save Changes'}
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
