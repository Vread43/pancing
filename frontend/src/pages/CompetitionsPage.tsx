import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import MapFrame from '../components/MapFrame';
import L from 'leaflet';
import { api, Competition } from '../lib/api';

const createIcon = () =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 24px; height: 24px;
      background: #3B82F6;
      border: 2px solid white;
      border-radius: 12px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ms-MY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function CompetitionsPage() {
  const { t } = useTranslation();
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.competitions.list().then(setCompetitions).finally(() => setLoading(false));
  }, []);

  const withCoords = competitions.filter((c) => c.lat != null && c.lng != null);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <h1 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">{t('competitions.title')}</h1>

      {loading ? (
        <div className="glass-card px-6 sm:px-8 py-6 rounded-2xl sm:rounded-3xl">Memuatkan...</div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-4">
            {competitions.map((comp) => (
              <div
                key={comp.id}
                className="glass-card rounded-3xl p-5 glass-card-hover"
              >
                <h3 className="font-semibold text-lg text-white mb-3">
                  {comp.name}
                </h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  {comp.location && (
                    <span className="px-3 py-1 rounded-full text-xs bg-white/10 text-slate-300">
                      📍 {comp.location}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full text-xs bg-white/10 text-slate-300">
                    📅 {formatDate(comp.date)}
                  </span>
                  {comp.prize && (
                    <span className="px-3 py-1 rounded-full text-xs bg-emerald-500/20 text-emerald-400">
                      🏆 {comp.prize}
                    </span>
                  )}
                </div>
                {comp.organizer && (
                  <p className="text-sm text-slate-400 mb-2">
                    {t('competitions.organizer')}: {comp.organizer}
                  </p>
                )}
                {comp.description && (
                  <p className="text-slate-400 text-sm">{comp.description}</p>
                )}
              </div>
            ))}
          </div>
          <div className="h-64 sm:h-96 min-h-0">
            {withCoords.length > 0 ? (
              <MapFrame className="w-full h-full">
              <MapContainer
                center={[4.2105, 101.9758]}
                zoom={6}
                className="w-full h-full"
                style={{ background: '#0B1D3A' }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />
                {withCoords.map((comp) => (
                  <Marker
                    key={comp.id}
                    position={[comp.lat!, comp.lng!]}
                    icon={createIcon()}
                  >
                    <Popup>
                      <div className="text-slate-800 p-1">
                        <strong>{comp.name}</strong>
                        <br />
                        <span className="text-xs">{comp.location}</span>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
              </MapFrame>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500">
                Tiada peta lokasi
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
