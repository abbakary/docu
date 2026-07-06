'use client';

import dynamic from 'next/dynamic';
import { Map } from 'lucide-react';
import type { LocationPickerProps } from './location-picker';

const LocationPickerInner = dynamic(() => import('./location-picker'), {
  ssr: false,
  loading: () => (
    <div className="h-[350px] w-full bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl flex flex-col items-center justify-center gap-3 border border-slate-200 shadow-inner">
      <Map className="h-10 w-10 text-slate-400 animate-pulse" />
      <p className="text-sm text-slate-500 font-medium">Loading interactive map…</p>
    </div>
  ),
});

export function LocationPicker(props: LocationPickerProps) {
  return <LocationPickerInner {...props} />;
}
