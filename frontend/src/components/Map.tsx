import { useRef, useState, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Tooltip, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Spot } from '../lib/api';
import { api } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { useTranslation } from 'react-i18next';
import MapFrame from './MapFrame';
import MapWeatherOverlay from './MapWeatherOverlay';
import MapRadarOverlay from './MapRadarOverlay';
import MapLayerControl from './MapLayerControl';
import { getLubukBoundary, closePolygon } from '../lib/utils';

// Map pin icon for fishing spots - proper drop shape
function createPinIcon(fillColor: string) {
  return L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="28" height="36" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">
      <path fill="${fillColor}" stroke="#fff" stroke-width="1.5" d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0zm0 16.5c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z"/>
    </svg>`,
    className: 'spot-pin-icon',
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -36],
  });
}

const TILE_LAYERS: Record<string, { url: string; attribution: string }> = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap © CARTO',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri',
  },
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap',
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenTopoMap',
  },
};

interface MapProps {
  spots: Spot[];
  onSpotClick?: (spot: Spot) => void;
  center?: [number, number];
  zoom?: number;
  onMapClick?: (lat: number, lng: number) => void;
  selectedPosition?: { lat: number; lng: number } | null;
  selectedRadius?: number;
  showWeatherOverlay?: boolean;
  showMapControls?: boolean;
  showRadar?: boolean;
  onRadarToggle?: () => void;
}

export default function Map({
  spots,
  onSpotClick,
  center = [4.2105, 101.9758],
  zoom = 7,
  onMapClick,
  selectedPosition,
  selectedRadius = 500,
  showWeatherOverlay = false,
  showMapControls = false,
  showRadar = false,
  onRadarToggle,
}: MapProps) {
  const [layer, setLayer] = useState<'dark' | 'satellite' | 'standard' | 'terrain'>('dark');

  return (
    <MapFrame className="w-full h-full min-h-[400px]">
      <MapContainer
        center={center}
        zoom={zoom}
        className="w-full h-full min-h-[400px] relative"
        style={{ background: '#0B1D3A' }}
      >
        <TileLayer
          attribution={TILE_LAYERS[layer]?.attribution || TILE_LAYERS.dark.attribution}
          url={TILE_LAYERS[layer]?.url || TILE_LAYERS.dark.url}
        />
        {showMapControls && <MapLayerControl layer={layer} onLayerChange={setLayer} showRadar={showRadar} onRadarToggle={onRadarToggle} />}
        {showRadar && <MapRadarOverlay />}
        {showWeatherOverlay && <MapWeatherOverlay />}
        {onMapClick && <MapClickHandler onMapClick={onMapClick} />}
        <MapScale />
        {selectedPosition && (
          <Polygon
            positions={getLubukBoundary(selectedPosition.lat, selectedPosition.lng, selectedRadius)}
            pathOptions={{
              color: '#3B82F6',
              fillColor: '#3B82F6',
              fillOpacity: 0.2,
              weight: 2,
            }}
          />
        )}
        {spots.map((spot) => (
          <SpotMarker key={spot.id} spot={spot} onClick={() => onSpotClick?.(spot)} />
        ))}
      </MapContainer>
    </MapFrame>
  );
}

function SpotMarker({ spot, onClick }: { spot: Spot; onClick: () => void }) {
  const { t } = useTranslation();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const fetchedRef = useRef(false);

  const fillColor = spot.verificationStatus === 'verified' ? '#22c55e' : '#eab308';
  // Only use real boundary from OSM - no hexagon/pentagon fallback
  const hasRealBoundary = spot.regionBoundary && Array.isArray(spot.regionBoundary) && spot.regionBoundary.length >= 3;
  const boundary = hasRealBoundary ? closePolygon(spot.regionBoundary as [number, number][]) : null;

  const handleMouseOver = useCallback(() => {
    if (fetchedRef.current || loading) return;
    setLoading(true);
    api.weather
      .get(spot.lat, spot.lng)
      .then(setWeather)
      .catch(() => setWeather(null))
      .finally(() => {
        setLoading(false);
        fetchedRef.current = true;
      });
  }, [spot.lat, spot.lng, loading]);

  return (
    <>
      {/* Polygon only when we have real OSM boundary - no fake hexagons */}
      {boundary && (
        <Polygon
          positions={boundary}
          pathOptions={{
            color: fillColor,
            fillColor,
            fillOpacity: spot.verificationStatus === 'verified' ? 0.2 : 0.12,
            weight: spot.verificationStatus === 'verified' ? 2 : 1.5,
          }}
          eventHandlers={{
            click: onClick,
            mouseover: handleMouseOver,
          }}
        />
      )}
      {/* Map pin - always shown for every spot */}
      <Marker
        position={[spot.lat, spot.lng]}
        icon={createPinIcon(fillColor)}
        eventHandlers={{
          click: onClick,
          mouseover: handleMouseOver,
        }}
      >
        <Tooltip direction="top" offset={[0, -36]} opacity={1} className="spot-tooltip" permanent={false}>
          <div className="min-w-[260px] p-4 text-left">
            <div className="font-semibold text-white mb-1">{spot.name}</div>
            <div className="text-xs text-slate-400 mb-2">
              {t('spotTypes.' + spot.type)} • {spot.spotterCount} spotters
            </div>
            {spot.fishTypes && spot.fishTypes.length > 0 && (
              <div className="mb-2 pb-2 border-b border-white/10">
                <div className="text-xs font-medium text-emerald-400 mb-1">🐟 Ikan dijumpai:</div>
                <div className="flex flex-wrap gap-1">
                  {spot.fishTypes.map((f) => (
                    <span key={f} className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-400">
                      {t('fish.' + f)}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {weather && (
              <div className="text-xs text-slate-300 space-y-0.5 mb-2">
                <div>🌡️ {weather.temp}°C • 💨 {weather.windSpeed} km/h</div>
                <div>🌧️ {weather.rainProbability}%</div>
              </div>
            )}
            {loading && <div className="text-xs text-slate-500">Loading weather...</div>}
          </div>
        </Tooltip>
      </Marker>
    </>
  );
}

function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => onMapClick(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

function MapScale() {
  const map = useMap();
  useEffect(() => {
    const scale = L.control.scale({ imperial: false });
    scale.addTo(map);
    return () => {
      scale.remove();
    };
  }, [map]);
  return null;
}
