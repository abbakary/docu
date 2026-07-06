"use client"

import { useMemo, useState, useEffect, useCallback } from "react"
import { useAppStore } from "@/lib/store"
import { api } from "@/lib/api"
import type { Asset } from "@/lib/types"
import { AssetMap } from "@/components/gis/asset-map-loader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Map,
  MapPin,
  Layers,
  Filter,
  Search,
  Eye,
  Plus,
  ChevronLeft,
  Building2,
  Navigation,
  X,
} from "lucide-react"

type ViewMode = "list" | "add"

export default function GISMapPage() {
  const { currentUser } = useAppStore()
  const [assets, setAssets] = useState<Asset[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [newLocation, setNewLocation] = useState({
    name: "",
    category: "IT Equipment",
    lat: "",
    lng: "",
    department: "IT Department",
  })

  const canEdit = currentUser?.role === "admin" || currentUser?.role === "asset_manager"

  const loadAssets = useCallback(async () => {
    try {
      const res = await api.assets.gis()
      setAssets(res.data)
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => {
    loadAssets()
  }, [loadAssets])

  const mappableAssets = useMemo(
    () => assets.filter((a) => a.lat != null && a.lng != null),
    [assets]
  )

  const categories = useMemo(
    () => [...new Set(mappableAssets.map((a) => a.category))],
    [mappableAssets]
  )

  const filteredAssets = mappableAssets.filter((asset) => {
    const matchesCategory = categoryFilter === "all" || asset.category === categoryFilter
    const matchesStatus = statusFilter === "all" || asset.status === statusFilter
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.department.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesStatus && matchesSearch
  })

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "bg-emerald-100 text-emerald-700",
      maintenance: "bg-amber-100 text-amber-700",
      disposed: "bg-slate-100 text-slate-600",
      transferred: "bg-blue-100 text-blue-700",
    }
    return (
      <Badge className={`${styles[status] ?? "bg-slate-100 text-slate-700"} capitalize`}>
        {status}
      </Badge>
    )
  }

  const handleAddLocation = () => {
    console.log("Adding asset location:", newLocation)
    setViewMode("list")
    setNewLocation({ name: "", category: "IT Equipment", lat: "", lng: "", department: "IT Department" })
  }

  if (viewMode === "add" && canEdit) {
    const previewLat = parseFloat(newLocation.lat)
    const previewLng = parseFloat(newLocation.lng)
    const previewAssets =
      !isNaN(previewLat) && !isNaN(previewLng)
        ? [
            {
              ...mappableAssets[0],
              id: "preview",
              name: newLocation.name || "New Location",
              lat: previewLat,
              lng: previewLng,
              category: newLocation.category,
              department: newLocation.department,
            } as Asset,
          ]
        : []

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setViewMode("list")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Map
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pin Asset Location</h1>
            <p className="text-muted-foreground">Set coordinates on the live street map</p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-5">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-5 w-5" />
                  Location Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Asset / Location Name</Label>
                  <Input
                    id="name"
                    value={newLocation.name}
                    onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                    placeholder="e.g. Server Room Rack A"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat">Latitude</Label>
                    <Input
                      id="lat"
                      type="number"
                      step="any"
                      value={newLocation.lat}
                      onChange={(e) => setNewLocation({ ...newLocation, lat: e.target.value })}
                      placeholder="-1.2921"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lng">Longitude</Label>
                    <Input
                      id="lng"
                      type="number"
                      step="any"
                      value={newLocation.lng}
                      onChange={(e) => setNewLocation({ ...newLocation, lng: e.target.value })}
                      placeholder="36.8219"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={newLocation.category}
                    onValueChange={(v) => setNewLocation({ ...newLocation, category: v })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button onClick={handleAddLocation} className="bg-gradient-to-r from-cyan-600 to-blue-600">
                    <Plus className="h-4 w-4 mr-2" />
                    Save Location
                  </Button>
                  <Button variant="outline" onClick={() => setViewMode("list")}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-7">
            <Card className="border-0 shadow-lg overflow-hidden">
              <CardHeader className="bg-slate-800 text-white py-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Map className="h-4 w-4" />
                  Live Map Preview — OpenStreetMap
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <AssetMap
                  assets={previewAssets.length ? previewAssets : mappableAssets}
                  selectedId={previewAssets.length ? "preview" : null}
                  className="h-[480px] w-full"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">GIS Asset Map</h1>
          <p className="text-muted-foreground">
            Real street map with {mappableAssets.length} geolocated assets in Nairobi
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => setViewMode("add")}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Pin Location
          </Button>
        )}
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assets, serial numbers, departments…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="disposed">Disposed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Map className="h-4 w-4" />
                  OpenStreetMap — Asset Locations
                </CardTitle>
                <span className="text-xs text-slate-300">{filteredAssets.length} markers</span>
              </div>
            </CardHeader>
            <CardContent className="p-0 relative">
              <AssetMap
                assets={filteredAssets}
                selectedId={selectedAsset?.id}
                onSelect={setSelectedAsset}
                className="h-[520px] w-full"
              />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur rounded-lg p-3 shadow-lg z-[1000] pointer-events-none">
                <p className="text-xs font-semibold text-slate-700 mb-2">Legend</p>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Active</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500" /> Maintenance</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-slate-400" /> Disposed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {selectedAsset && (
            <Card className="border-0 shadow-lg border-l-4 border-l-cyan-500">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{selectedAsset.name}</h3>
                      <p className="text-sm text-slate-500">{selectedAsset.serialNumber} · {selectedAsset.category}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {getStatusBadge(selectedAsset.status)}
                        <Badge variant="outline">{selectedAsset.department}</Badge>
                      </div>
                      <p className="text-xs font-mono text-slate-400 mt-2">
                        {selectedAsset.lat?.toFixed(5)}, {selectedAsset.lng?.toFixed(5)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${selectedAsset.lat}&mlon=${selectedAsset.lng}#map=17/${selectedAsset.lat}/${selectedAsset.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Navigation className="h-4 w-4 mr-1" />
                        Directions
                      </a>
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setSelectedAsset(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4">
          <Card className="border-0 shadow-lg h-full">
            <CardHeader className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-t-lg py-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Assets ({filteredAssets.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 max-h-[600px] overflow-y-auto">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className={`p-4 border-b cursor-pointer transition-colors hover:bg-cyan-50/50 ${
                    selectedAsset?.id === asset.id ? "bg-cyan-50 ring-1 ring-inset ring-cyan-200" : ""
                  }`}
                  onClick={() => setSelectedAsset(asset)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      asset.status === "active" ? "bg-emerald-100 text-emerald-600" :
                      asset.status === "maintenance" ? "bg-amber-100 text-amber-600" :
                      "bg-slate-100 text-slate-500"
                    }`}>
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{asset.name}</p>
                      <p className="text-xs text-muted-foreground">{asset.category}</p>
                      <p className="text-xs font-mono text-muted-foreground mt-1">
                        {asset.lat?.toFixed(4)}, {asset.lng?.toFixed(4)}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredAssets.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No assets match your filters
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
