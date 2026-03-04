import { MapContainer, TileLayer, Polygon, useMapEvents } from 'react-leaflet';
import MapFrame from './MapFrame';
import { getLubukBoundary } from '../lib/utils';

type AddSpotMapMode = 'point' | 'polygon';

interface AddSpotMapProps {
  center?: [number, number];
  zoom?: number;
  radius?: number;
  position: { lat: number; lng: number } | null;
  regionBoundary: [number, number][] | null;
  mode: AddSpotMapMode;
  onPositionChange: (pos: { lat: number; lng: number } | null) => void;
  onRegionBoundaryChange: (boundary: [number, number][] | null) => void;
}

export default function AddSpotMap({
  center = [4.2105, 101.9758],
  zoom = 7,
  radius = 500,
  position,
  regionBoundary,
  mode,
  onPositionChange,
  onRegionBoundaryChange,
}: AddSpotMapProps) {
  return (
    <MapFrame className="w-full h-full min-h-[300px]">
      <MapContainer
        center={center}
        zoom={zoom}
        className="w-full h-full min-h-[300px]"
        style={{ background: '#0B1D3A' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapClickHandler
          mode={mode}
          regionBoundary={regionBoundary}
          onPositionChange={onPositionChange}
          onRegionBoundaryChange={onRegionBoundaryChange}
        />
        {position && mode === 'point' && (
          <Polygon
            positions={getLubukBoundary(position.lat, position.lng, radius)}
            pathOptions={{
              color: '#3B82F6',
              fillColor: '#3B82F6',
              fillOpacity: 0.2,
              weight: 2,
            }}
          />
        )}
        {regionBoundary && regionBoundary.length >= 3 && mode === 'polygon' && (
          <Polygon
            positions={regionBoundary}
            pathOptions={{
              color: '#22c55e',
              fillColor: '#22c55e',
              fillOpacity: 0.25,
              weight: 2,
            }}
          />
        )}
      </MapContainer>
    </MapFrame>
  );
}

function MapClickHandler({
  mode,
  regionBoundary,
  onPositionChange,
  onRegionBoundaryChange,
}: {
  mode: AddSpotMapMode;
  regionBoundary: [number, number][] | null;
  onPositionChange: (pos: { lat: number; lng: number } | null) => void;
  onRegionBoundaryChange: (boundary: [number, number][] | null) => void;
}) {
  useMapEvents({
    click: (e) => {
      if (mode === 'point') {
        onPositionChange({ lat: e.latlng.lat, lng: e.latlng.lng });
        onRegionBoundaryChange(null);
      } else {
        const newPoint: [number, number] = [e.latlng.lat, e.latlng.lng];
        const current = regionBoundary || [];
        onRegionBoundaryChange([...current, newPoint]);
        onPositionChange(null);
      }
    },
  });
  return null;
}
