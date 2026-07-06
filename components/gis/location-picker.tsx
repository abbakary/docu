'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export interface LocationPickerProps {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [-1.2921, 36.8219]; // Default: Nairobi

// Indigo colored premium indicator icon
function createPickerIcon() {
  return L.divIcon({
    className: 'location-picker-marker',
    html: `<div style="background:#6366f1;width:32px;height:32px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(99,102,241,0.5);display:flex;align-items:center;justify-content:center;transition:all 0.2s;">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
}

// Controller component to handle map clicks
function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Controller component to fly to coordinates when changed
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom() < 12 ? 15 : map.getZoom());
  }, [center, map]);
  return null;
}

export default function LocationPicker({
  lat,
  lng,
  onChange,
  className = 'h-[350px] w-full rounded-xl overflow-hidden shadow-inner border border-slate-200 relative',
}: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const markerPosition: [number, number] | null =
    lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng) ? [lat, lng] : null;

  const center: [number, number] = markerPosition || DEFAULT_CENTER;

  const handleSearch = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();

      if (data && data.length > 0) {
        const firstResult = data[0];
        const newLat = parseFloat(firstResult.lat);
        const newLng = parseFloat(firstResult.lon);
        onChange(newLat, newLng);
      } else {
        setSearchError('No locations found for this query.');
      }
    } catch (err) {
      console.error(err);
      setSearchError('Failed to contact search service.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleSearch();
    }
  };

  return (
    <div className="space-y-3">
      {/* Geocoding search input container - DIV instead of nested FORM to prevent submission refresh */}
      <div className="flex gap-2 relative z-[1001]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search address or location name (e.g. Nairobi, Kenya)..."
            className="pl-9 pr-4 py-2 border-slate-200 bg-white shadow-sm"
          />
        </div>
        <Button
          type="button"
          onClick={handleSearch}
          disabled={isSearching}
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex gap-2"
        >
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          Find
        </Button>
      </div>

      {searchError && (
        <p className="text-xs text-rose-500 font-medium">{searchError}</p>
      )}

      {/* Real leaflet map container */}
      <div className={className}>
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom
          className="h-full w-full z-0"
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onClick={onChange} />
          <MapController center={center} />

          {markerPosition && (
            <Marker
              position={markerPosition}
              icon={createPickerIcon()}
            />
          )}
        </MapContainer>
        <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-[10px] text-slate-500 font-medium z-[1000] pointer-events-none flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          Click anywhere on the map to pin location coordinates.
        </div>
      </div>
    </div>
  );
}
