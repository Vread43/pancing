import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Map from '../components/Map';
import WeatherOverlay from '../components/WeatherOverlay';
import TideChart from '../components/TideChart';
import SpotChat from '../components/SpotChat';
import { api, Spot } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { calcFishingScore, getFishingScoreLabel, getBestTimeWindows } from '../lib/fishingScore';

export default function SpotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [presenceCount, setPresenceCount] = useState(0);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingPresence, setSendingPresence] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.spots.get(id).then(setSpot).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api.presence.get(id).then((r) => setPresenceCount(r.count));
    const interval = setInterval(() => {
      api.presence.get(id).then((r) => setPresenceCount(r.count));
    }, 30000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    if (!spot) return;
    api.weather.get(spot.lat, spot.lng).then(setWeather).catch(() => setWeather(null));
  }, [spot]);

  const handleImHere = async () => {
    if (!id) return;
    setSendingPresence(true);
    try {
      const res = await api.presence.add(id);
      setPresenceCount(res.count);
    } finally {
      setSendingPresence(false);
    }
  };

  if (loading || !spot) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="glass-card px-8 py-6 rounded-3xl">
          {loading ? 'Memuatkan...' : 'Spot tidak dijumpai'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="px-4 py-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition flex items-center gap-2 text-sm"
      >
        ← Kembali
      </button>

      <div className="glass-card rounded-2xl sm:rounded-3xl overflow-hidden">
        <div className="h-48 sm:h-72">
          <Map
            spots={[spot]}
            center={[spot.lat, spot.lng]}
            zoom={spot.regionBoundary && spot.regionBoundary.length >= 3 ? 14 : 13}
          />
        </div>
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-white">{spot.name}</h1>
            <span
              className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                spot.verificationStatus === 'verified'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {spot.verificationStatus === 'verified'
                ? t('map.verified')
                : t('map.unverified')}
            </span>
            <span className="px-4 py-1.5 rounded-full text-sm bg-white/10 text-slate-300">
              {t('spotTypes.' + spot.type)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs bg-white/10">
              Kawasan: {spot.regionBoundary && spot.regionBoundary.length >= 3
                ? `Polygon (${spot.regionBoundary.length} titik)`
                : `Hexagon ~${spot.radius ?? 500}m`}
            </span>
          </div>

          {spot.description && (
            <p className="text-slate-300">{spot.description}</p>
          )}

          {/* Fishing Score + Best Time */}
          {weather && (
            <div className="flex flex-wrap gap-3">
              {(() => {
                const score = calcFishingScore(weather, presenceCount, spot.type);
                const label = getFishingScoreLabel(score);
                return (
                  <div className="flex items-center gap-2">
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                      label === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                      label === 'moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {t('map.fishingScore')}: {score}/100 {label === 'good' ? '🔥' : label === 'moderate' ? '⚠️' : '❌'}
                    </span>
                    <span className="text-slate-500 text-sm">
                      {label === 'good' ? t('map.goodTimeToCast') : label === 'moderate' ? t('map.moderate') : t('map.notRecommended')}
                    </span>
                  </div>
                );
              })()}
              <div className="text-sm text-slate-400">
                {t('map.bestTimeToday')}: {getBestTimeWindows().map((w) => `${w.start}–${w.end}`).join(' | ')}
              </div>
            </div>
          )}

          {/* Safety + Road Access */}
          <div className="flex flex-wrap gap-2">
            {spot.safetyWarnings && spot.safetyWarnings.length > 0 && (
              <>
                {spot.safetyWarnings.map((w) => (
                  <span key={w} className="px-3 py-1.5 rounded-full text-xs bg-amber-500/20 text-amber-400">
                    {w === 'strong_current' && '🌊'}
                    {w === 'crocodile' && '🐊'}
                    {w === 'private' && '🚫'}
                    {w === 'slippery_rocks' && '🪨'}
                    {' '}{t('safety.' + w)}
                  </span>
                ))}
              </>
            )}
            {spot.roadAccess && (
              <span className="px-3 py-1.5 rounded-full text-xs bg-white/10 text-slate-300">
                {spot.roadAccess === 'car' && '🚗'}
                {spot.roadAccess === '4x4' && '🛻'}
                {spot.roadAccess === 'walk' && '🚶'}
                {spot.roadAccess === 'boat' && '🚤'}
                {' '}{t('roadAccess.' + spot.roadAccess)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-4 py-2 rounded-full text-sm bg-white/10">
              {t('map.spotterCount', { count: spot.spotterCount })}
            </span>
            <span className="px-4 py-2 rounded-full text-sm bg-accent-blue/20 text-accent-light">
              {t('map.anglersHere', { count: presenceCount })}
            </span>
          </div>

          {/* Most caught here */}
          {(spot.topSpecies || (spot.fishTypes && spot.fishTypes.length > 0)) && (
            <p className="text-sm text-slate-400">
              Most caught here: <span className="text-emerald-400 font-medium">{t('fish.' + (spot.topSpecies || spot.fishTypes![0]))}</span>
            </p>
          )}

          {spot.fishTypes && spot.fishTypes.length > 0 && (
            <div className="glass-card rounded-2xl p-4 border border-emerald-500/20">
              <h4 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                🐟 {t('dashboard.fishSpotted')} — Ikan dijumpai di kawasan spot ini
              </h4>
              <div className="flex flex-wrap gap-2">
                {spot.fishTypes.map((f) => (
                  <span
                    key={f}
                    className="px-4 py-2 rounded-full text-sm font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  >
                    {t('fish.' + f)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {weather && <WeatherOverlay weather={weather} />}

          {spot.type === 'laut' && <TideChart />}

          <SpotChat spotId={spot.id} />

          <button
            onClick={handleImHere}
            disabled={sendingPresence}
            className="w-full py-4 rounded-full bg-accent-blue/40 hover:bg-accent-blue/60 text-white font-semibold transition disabled:opacity-50"
          >
            {sendingPresence ? '...' : t('map.imHere')}
          </button>
        </div>
      </div>
    </div>
  );
}
