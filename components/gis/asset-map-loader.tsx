'use client';

import dynamic from 'next/dynamic';
import { Map } from 'lucide-react';
import type { AssetMapProps } from './asset-map';

const AssetMapInner = dynamic(() => import('./asset-map'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full min-h-[400px] bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex flex-col items-center justify-center gap-3">
      <Map className="h-10 w-10 text-slate-400 animate-pulse" />
      <p className="text-sm text-slate-500">Loading map…</p>
    </div>
  ),
});

export function AssetMap(props: AssetMapProps) {
  return <AssetMapInner {...props} />;
}
