'use client';

import type { Document } from '@/lib/types';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FileText,
  Download,
  Edit2,
  X,
  Sparkles,
  ExternalLink,
  Image as ImageIcon,
  File,
} from 'lucide-react';

interface DocumentPreviewPanelProps {
  document: Document;
  onClose: () => void;
  onEdit: (doc: Document) => void;
  getAssetName: (assetId: string) => string;
  getTypeBadge: (type: string) => React.ReactNode;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PreviewContent({ url, mimeType, name }: { url: string; mimeType?: string; name: string }) {
  const isImage = mimeType?.startsWith('image/');
  const isPdf = mimeType === 'application/pdf' || url.toLowerCase().endsWith('.pdf');
  const isHtml = mimeType === 'text/html' || url.toLowerCase().endsWith('.html');

  if (isImage) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-100 p-4">
        <img src={url} alt={name} className="max-h-full max-w-full object-contain rounded-lg shadow-md" />
      </div>
    );
  }

  if (isPdf || isHtml) {
    return (
      <iframe
        src={url}
        title={name}
        className="w-full h-full border-0 bg-white"
        // Removing sandbox attribute allows Chrome's native PDF engine to mount and render documents directly inside the iframe
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 bg-slate-50 text-slate-500 p-8">
      <File className="w-16 h-16 opacity-40" />
      <p className="text-sm text-center">Preview not available for this file type.</p>
      <Button variant="outline" size="sm" asChild>
        <a href={url} download target="_blank" rel="noopener noreferrer">
          <Download className="w-4 h-4 mr-2" />
          Download file
        </a>
      </Button>
    </div>
  );
}

export function DocumentPreviewPanel({
  document,
  onClose,
  onEdit,
  getAssetName,
  getTypeBadge,
}: DocumentPreviewPanelProps) {
  const getFullPreviewUrl = (doc: Document) => {
    if (!doc.previewUrl) return api.documents.previewUrl(doc.id);
    if (doc.previewUrl.startsWith('http')) return doc.previewUrl;
    
    const apiRoot = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    if (doc.previewUrl.startsWith('/')) {
      if (doc.previewUrl.startsWith('/api/v1')) {
        const origin = apiRoot.replace('/api/v1', '');
        return `${origin}${doc.previewUrl}`;
      }
      return `${apiRoot}${doc.previewUrl}`;
    }
    return doc.previewUrl;
  };

  const previewUrl = getFullPreviewUrl(document);

  const isExpired =
    document.expiryDate && new Date(document.expiryDate) < new Date();

  return (
    <Card className="border-0 shadow-xl bg-white overflow-hidden flex flex-col h-full min-h-[600px]">
      <CardHeader className="border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-lg text-white truncate">{document.name}</CardTitle>
              <p className="text-white/75 text-sm truncate">{getAssetName(document.assetId ?? '')}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 shrink-0"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0 flex flex-col flex-1 min-h-0">
        {/* Document viewer */}
        <div className="relative flex-1 min-h-[420px] bg-slate-100 border-b">
          {previewUrl ? (
            <PreviewContent
              url={previewUrl}
              mimeType={document.mimeType}
              name={document.name}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
              <ImageIcon className="w-12 h-12" />
              <p className="text-sm">No preview available</p>
            </div>
          )}
          <div className="absolute top-3 right-3 flex gap-2">
            {previewUrl && (
              <Button size="sm" variant="secondary" className="shadow-md h-8" asChild>
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                  Open
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Metadata strip */}
        <ScrollArea className="max-h-[220px] shrink-0">
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {getTypeBadge(document.type)}
              {isExpired ? (
                <Badge variant="destructive">Expired</Badge>
              ) : (
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Active</Badge>
              )}
              {document.aiClassified && (
                <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 gap-1">
                  <Sparkles className="w-3 h-3" />
                  AI {document.aiConfidence}%
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-slate-400 text-xs">Uploaded</Label>
                <p className="font-medium text-slate-800 mt-0.5">
                  {new Date(document.uploadedAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <Label className="text-slate-400 text-xs">File size</Label>
                <p className="font-medium text-slate-800 mt-0.5">{formatBytes(document.fileSize)}</p>
              </div>
              <div>
                <Label className="text-slate-400 text-xs">Expiry</Label>
                <p className="font-medium text-slate-800 mt-0.5">
                  {document.expiryDate
                    ? new Date(document.expiryDate).toLocaleDateString()
                    : 'No expiry'}
                </p>
              </div>
              <div>
                <Label className="text-slate-400 text-xs">Linked asset</Label>
                <p className="font-medium text-slate-800 mt-0.5 truncate">
                  {getAssetName(document.assetId ?? '')}
                </p>
              </div>
            </div>

            {document.ocrText && (
              <div className="p-3 bg-violet-50 rounded-lg border border-violet-100">
                <p className="text-xs font-medium text-violet-800 mb-1">Extracted text (OCR)</p>
                <p className="text-xs text-violet-600 line-clamp-3">{document.ocrText}</p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                className="gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                onClick={() => onEdit(document)}
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </Button>
              {previewUrl && (
                <Button size="sm" variant="outline" className="gap-1.5" asChild>
                  <a href={previewUrl} download={document.filePath}>
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                </Button>
              )}
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function getAssetNameFromMock(assetId: string) {
  return mockAssets.find((a) => a.id === assetId)?.name ?? 'Unknown Asset';
}
