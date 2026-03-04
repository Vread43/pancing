import { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Map from '../components/Map';
import MapSearchBar from '../components/MapSearchBar';
import NearMeSuggestions from '../components/NearMeSuggestions';
import MapRecommendations from '../components/MapRecommendations';
import MapControls from '../components/MapControls';
import { api, Spot } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { RefreshCw, Fish, X, Navigation, MapPin } from 'lucide-react';
import { calcFishingScore, getFishingScoreLabel } from '../lib/fishingScore';

export default function MapPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [presenceCount, setPresenceCount] = useState(0);
  const [search, setSearch] = useState('');
  const [showNearMe, setShowNearMe] = useState(false);
  const [showSpotCard, setShowSpotCard] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const fetchSpots = () => api.spots.list().then(setSpots);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => setUserLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    fetchSpots().finally(() => setLoading(false));
  }, []);

  const [showRadar, setShowRadar] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await api.scrape.refresh();
      await fetchSpots();
    } catch {
      await fetchSpots();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!selectedSpot) {
      setWeather(null);
      setPresenceCount(0);
      setShowSpotCard(false);
      return;
    }
    setShowSpotCard(true);
    api.weather.get(selectedSpot.lat, selectedSpot.lng).then(setWeather).catch(() => setWeather(null));
    api.presence.get(selectedSpot.id).then((r) => setPresenceCount(r.count));
  }, [selectedSpot]);

  const filteredSpots = useMemo(() => {
    if (!search.trim()) return spots;
    const q = search.toLowerCase();
    return spots.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q) ||
        (s.fishTypes || []).some((f) => t('fish.' + f).toLowerCase().includes(q))
    );
  }, [spots, search, t]);

  const handleSpotClick = (spot: Spot) => {
    setSelectedSpot(spot);
    setShowNearMe(false);
  };

  const fishingScore = selectedSpot && weather
    ? calcFishingScore(weather, presenceCount, selectedSpot.type)
    : null;
  const scoreLabel = fishingScore != null ? getFishingScoreLabel(fishingScore) : null;

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col overflow-hidden">
      {/* Top bar: search + actions - clear spacing from nav */}
      {!loading && spots.length > 0 && (
        <div className="flex-shrink-0 px-4 py-4 flex flex-wrap items-center gap-4 bg-ocean-950/40 border-b border-white/5">
          <div className="flex-1 min-w-[200px] max-w-md">
            <MapSearchBar
              value={search}
              onChange={setSearch}
              onNearMeClick={() => setShowNearMe((o) => !o)}
              showNearMe={showNearMe}
            />
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh data dari API"
            className="px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition disabled:opacity-50 flex items-center gap-2"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link to="/fish-dictionary" className="px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition flex items-center gap-2">
            <Fish size={16} />
            Kamus Ikan
          </Link>
        </div>
      )}

      {/* Map: full area */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <div className={`flex-1 min-w-0 transition-all ${showNearMe ? 'md:w-[calc(100%-280px)]' : ''}`}>
          <div className="h-full relative">
            {!loading && spots.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="glass-card rounded-2xl p-6 text-center max-w-sm">
                  <p className="text-slate-400 mb-4">Tiada spot pancing lagi.</p>
                  <Link to="/add-spot" className="inline-block px-4 py-2 rounded-full bg-accent-blue/40 text-accent-light text-sm font-medium">
                    Tambah spot pertama
                  </Link>
                </div>
              </div>
            )}
            {(!loading && spots.length > 0) && (
              <>
                <Map
                  spots={filteredSpots}
                  onSpotClick={handleSpotClick}
                  center={[4.2105, 101.9758]}
                  zoom={6}
                  showWeatherOverlay
                  showMapControls
                  showRadar={showRadar}
                  onRadarToggle={() => setShowRadar((r) => !r)}
                />
                <MapRecommendations
                  spots={filteredSpots}
                  onSpotClick={handleSpotClick}
                  userLocation={userLocation}
                />
                <MapControls
                  onRefresh={handleRefresh}
                  refreshing={refreshing}
                  selectedSpot={selectedSpot}
                  userLocation={userLocation}
                />
              </>
            )}
          </div>
        </div>

        {showNearMe && (
          <div className="hidden md:block w-72 flex-shrink-0 border-l border-white/10 overflow-y-auto bg-ocean-950/50 p-3">
            <NearMeSuggestions spots={spots} onSpotClick={handleSpotClick} filterType="sungai" />
          </div>
        )}
      </div>

      {showNearMe && (
        <>
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/50"
            onClick={() => setShowNearMe(false)}
            aria-hidden
          />
          <div className="md:hidden fixed inset-x-0 bottom-0 z-50 max-h-[55vh] overflow-y-auto bg-ocean-950 border-t border-white/10 rounded-t-2xl shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between px-4 py-3 bg-ocean-950 border-b border-white/5">
              <h3 className="font-semibold text-white flex items-center gap-2"><MapPin size={18} /> {t('map.nearMe')}</h3>
              <button onClick={() => setShowNearMe(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-400"><X size={16} /></button>
            </div>
            <div className="p-3">
              <NearMeSuggestions spots={spots} onSpotClick={(s) => { handleSpotClick(s); setShowNearMe(false); }} filterType="sungai" />
            </div>
          </div>
        </>
      )}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-ocean-950/80 z-50">
          <div className="glass-card px-6 py-4 rounded-full">Memuatkan...</div>
        </div>
      )}

      {selectedSpot && showSpotCard && (
        <div className="absolute bottom-0 left-0 right-0 z-30 max-h-[45vh] overflow-y-auto">
          <div className="mx-2 mb-2 rounded-t-2xl overflow-hidden glass-card border border-white/10">
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-white">{selectedSpot.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-white/10">{t('spotTypes.' + selectedSpot.type)}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      selectedSpot.verificationStatus === 'verified' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {selectedSpot.verificationStatus === 'verified' ? t('map.verified') : t('map.unverified')}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {scoreLabel && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      scoreLabel === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                      scoreLabel === 'moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {fishingScore != null && `${fishingScore}/100`} {scoreLabel === 'good' ? '🔥' : scoreLabel === 'moderate' ? '⚠️' : '❌'}
                    </span>
                  )}
                  <button onClick={() => setSelectedSpot(null)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-400"><X size={16} /></button>
                </div>
              </div>
              {selectedSpot.fishTypes && selectedSpot.fishTypes.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  <span className="text-xs text-slate-500">Most caught:</span>
                  {selectedSpot.fishTypes.slice(0, 3).map((f) => (
                    <span key={f} className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/15 text-emerald-400">{t('fish.' + f)}</span>
                  ))}
                </div>
              )}
              {weather && (
                <div className="flex gap-2 text-xs text-slate-400">
                  <span>🌡️ {weather.temp}°C</span>
                  <span>💨 {weather.windSpeed} km/h</span>
                  <span>🌧️ {weather.rainProbability}%</span>
                </div>
              )}
              <div className="flex gap-2">
                <a
                  href={userLocation
                    ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${selectedSpot.lat},${selectedSpot.lng}`
                    : `https://www.google.com/maps/dir/?api=1&destination=${selectedSpot.lat},${selectedSpot.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 font-medium text-sm text-center flex items-center justify-center gap-2"
                >
                  <Navigation size={16} /> Arah
                </a>
                <button
                  onClick={() => navigate('/spot/' + selectedSpot.id)}
                  className="flex-1 py-2.5 rounded-full bg-accent-blue/40 hover:bg-accent-blue/60 text-accent-light font-medium text-sm"
                >
                  Lihat Detail
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
