"use client"

import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import { LatLng, Icon } from 'leaflet'
import { MapPin, Crosshair } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icon
const markerIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

interface LocationPickerProps {
  onSelect: (lat: number, lng: number, address: string) => void
}

function MapClickHandler({ 
  onLocationSelect 
}: { 
  onLocationSelect: (latlng: LatLng) => void 
}) {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng)
    },
  })
  return null
}

function LocateButton({ onLocate }: { onLocate: (lat: number, lng: number) => void }) {
  const map = useMap()
  
  const handleLocate = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        map.flyTo([latitude, longitude], 16)
        onLocate(latitude, longitude)
      },
      () => {
        alert('Unable to get your location')
      }
    )
  }

  return (
    <Button
      size="icon"
      variant="secondary"
      className="absolute right-3 top-3 z-[1000] h-10 w-10 rounded-full shadow-lg"
      onClick={handleLocate}
    >
      <Crosshair className="h-5 w-5" />
    </Button>
  )
}

export default function LocationPicker({ onSelect }: LocationPickerProps) {
  const [position, setPosition] = useState<LatLng | null>(null)
  const [address, setAddress] = useState('')
  const [searching, setSearching] = useState(false)
  
  // Default center (Tashkent, Uzbekistan)
  const defaultCenter: [number, number] = [41.299496, 69.240073]
  
  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      )
      const data = await response.json()
      return data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    } catch {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    }
  }, [])

  const handleLocationSelect = useCallback(async (latlng: LatLng) => {
    setPosition(latlng)
    const addr = await reverseGeocode(latlng.lat, latlng.lng)
    setAddress(addr)
  }, [reverseGeocode])

  const handleLocate = useCallback(async (lat: number, lng: number) => {
    const latlng = new LatLng(lat, lng)
    setPosition(latlng)
    const addr = await reverseGeocode(lat, lng)
    setAddress(addr)
  }, [reverseGeocode])

  const handleConfirm = () => {
    if (position) {
      onSelect(position.lat, position.lng, address)
    }
  }

  const handleSearch = async () => {
    if (!address.trim()) return
    
    setSearching(true)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      )
      const data = await response.json()
      if (data.length > 0) {
        const { lat, lon, display_name } = data[0]
        const latlng = new LatLng(parseFloat(lat), parseFloat(lon))
        setPosition(latlng)
        setAddress(display_name)
      }
    } catch (error) {
      console.error('Search failed:', error)
    }
    setSearching(false)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Search */}
      <div className="flex gap-2 p-4">
        <Input
          placeholder="Search address..."
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={searching}>
          Search
        </Button>
      </div>

      {/* Map */}
      <div className="relative flex-1">
        <MapContainer
          center={position ? [position.lat, position.lng] : defaultCenter}
          zoom={13}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onLocationSelect={handleLocationSelect} />
          <LocateButton onLocate={handleLocate} />
          {position && <Marker position={position} icon={markerIcon} />}
        </MapContainer>
      </div>

      {/* Confirm */}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground line-clamp-2">
            {position ? address : 'Tap on the map to select a location'}
          </p>
        </div>
        <Button
          className="w-full"
          onClick={handleConfirm}
          disabled={!position}
        >
          Confirm Location
        </Button>
      </div>
    </div>
  )
}
