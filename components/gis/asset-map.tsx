'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Asset } from '@/lib/types';

export interface AssetMapProps {
  assets: Asset[];
  selectedId?: string | null;
  onSelect?: (asset: Asset) => void;
  className?: string;
  zoom?: number;
}

const NAIROBI_CENTER: [number, number] = [-1.2925, 36.822];

function getStatusColor(status: string) {
  switch (status) {
    case 'active':
      return '#10b981';
    case 'maintenance':
      return '#f59e0b';
    case 'retired':
    case 'disposed':
      return '#94a3b8';
    default:
      return '#3b82f6';
  }
}

function createAssetIcon(status: string, selected: boolean) {
  const color = getStatusColor(status);
  const size = selected ? 36 : 28;
  const ring = selected ? 'box-shadow:0 0 0 4px rgba(59,130,246,.45);' : 'box-shadow:0 2px 8px rgba(0,0,0,.25);';

  return L.divIcon({
    className: 'asset-map-marker',
    html: `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:3px solid white;${ring}display:flex;align-items:center;justify-content:center;transition:all .2s;">
      <svg xmlns="http://www.w3.org/2000/svg" width="${selected ? 16 : 12}" height="${selected ? 16 : 12}" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

function FlyToAsset({ asset }: { asset?: Asset | null }) {
  const map = useMap();

  useEffect(() => {
    if (asset?.lat != null && asset?.lng != null) {
      map.flyTo([asset.lat, asset.lng], 17, { duration: 0.8 });
    }
  }, [asset, map]);

  return null;
}

function FitBounds({ assets }: { assets: Asset[] }) {
  const map = useMap();

  useEffect(() => {
    const points = assets.filter((a) => a.lat != null && a.lng != null);
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat!, points[0].lng!], 16);
      return;
    }
    const bounds = L.latLngBounds(points.map((a) => [a.lat!, a.lng!]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
  }, [assets, map]);

  return null;
}

export default function AssetMap({
  assets,
  selectedId,
  onSelect,
  className = 'h-[520px] w-full rounded-lg overflow-hidden',
  zoom = 15,
}: AssetMapProps) {
  const mappableAssets = assets.filter((a) => a.lat != null && a.lng != null);
  const selectedAsset = mappableAssets.find((a) => a.id === selectedId) ?? null;

  const center: [number, number] =
    selectedAsset?.lat != null && selectedAsset?.lng != null
      ? [selectedAsset.lat, selectedAsset.lng]
      : mappableAssets.length > 0
        ? [mappableAssets[0].lat!, mappableAssets[0].lng!]
        : NAIROBI_CENTER;

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full z-0"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {!selectedAsset && <FitBounds assets={mappableAssets} />}
        {selectedAsset && <FlyToAsset asset={selectedAsset} />}

        {mappableAssets.map((asset) => (
          <Marker
            key={asset.id}
            position={[asset.lat!, asset.lng!]}
            icon={createAssetIcon(asset.status, asset.id === selectedId)}
            eventHandlers={{
              click: () => onSelect?.(asset),
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-semibold text-slate-900 text-sm">{asset.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{asset.category}</p>
                <p className="text-xs text-slate-500">{asset.department}</p>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  {asset.lat?.toFixed(4)}, {asset.lng?.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
