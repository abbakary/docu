import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Document } from './types';
import { mockDocuments as seedDocuments } from './mock-data';

export interface UploadPayload {
  name: string;
  type: Document['type'];
  assetId: string;
  expiryDate?: string;
  file: File;
}

interface DocumentState {
  documents: Document[];
  previewUrls: Record<string, string>;
  addDocument: (payload: UploadPayload) => Document;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  removeDocument: (id: string) => void;
  getPreviewUrl: (doc: Document) => string | undefined;
}

const normalizeSeed = (): Document[] =>
  seedDocuments.map((doc) => ({
    ...doc,
    previewUrl: doc.previewUrl ?? doc.filePath,
    mimeType: doc.mimeType ?? 'text/html',
  }));

export const useDocumentStore = create<DocumentState>()(
  persist(
    (set, get) => ({
      documents: normalizeSeed(),
      previewUrls: {},

      addDocument: (payload) => {
        const previewUrl = URL.createObjectURL(payload.file);
        const doc: Document = {
          id: `doc-${Date.now()}`,
          name: payload.name,
          type: payload.type,
          assetId: payload.assetId,
          filePath: payload.file.name,
          fileSize: payload.file.size,
          uploadedBy: 'user-1',
          uploadedAt: new Date().toISOString(),
          expiryDate: payload.expiryDate,
          status: payload.expiryDate && new Date(payload.expiryDate) < new Date() ? 'expired' : 'active',
          aiClassified: true,
          aiConfidence: Math.floor(88 + Math.random() * 10),
          previewUrl,
          mimeType: payload.file.type || 'application/octet-stream',
        };

        set((state) => ({
          documents: [doc, ...state.documents],
          previewUrls: { ...state.previewUrls, [doc.id]: previewUrl },
        }));

        return doc;
      },

      updateDocument: (id, updates) =>
        set((state) => ({
          documents: state.documents.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        })),

      removeDocument: (id) => {
        const { previewUrls } = get();
        const blobUrl = previewUrls[id];
        if (blobUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(blobUrl);
        }
        set((state) => {
          const next = { ...state.previewUrls };
          delete next[id];
          return {
            documents: state.documents.filter((d) => d.id !== id),
            previewUrls: next,
          };
        });
      },

      getPreviewUrl: (doc) => {
        const { previewUrls } = get();
        return previewUrls[doc.id] ?? doc.previewUrl ?? doc.filePath;
      },
    }),
    {
      name: 'document-storage',
      partialize: (state) => ({
        documents: state.documents.map(({ previewUrl, ...rest }) => ({
          ...rest,
          previewUrl: previewUrl?.startsWith('blob:') ? undefined : previewUrl,
        })),
      }),
    }
  )
);
