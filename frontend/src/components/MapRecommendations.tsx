import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Flame, ChevronDown, ChevronRight } from 'lucide-react';
import { api, Spot, SpotWithScore } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { calcFishingScore, getFishingScoreLabel } from '../lib/fishingScore';
import { haversineKm } from '../lib/utils';

interface MapRecommendationsProps {
  spots: Spot[];
  onSpotClick: (spot: Spot) => void;
  userLocation?: { lat: number; lng: number } | null;
}

export default function MapRecommendations({ spots, onSpotClick, userLocation }: MapRecommendationsProps) {
  const { t } = useTranslation();
  const [hotSpots, setHotSpots] = useState<SpotWithScore[]>([]);
  const [recommended, setRecommended] = useState<Array<Spot & { score: number; weather: WeatherData | null }>>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    api.dashboard.hotSpots().then(setHotSpots).catch(() => []);
  }, []);

  useEffect(() => {
    if (spots.length === 0) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const withWeather = await Promise.all(
        spots.slice(0, 8).map(async (s) => {
          try {
            const [weather, presence] = await Promise.all([
              api.weather.get(s.lat, s.lng),
              api.presence.get(s.id),
            ]);
            const score = calcFishingScore(weather, presence.count, s.type);
            return { ...s, score, weather };
          } catch {
            return { ...s, score: 0, weather: null };
          }
        })
      );
      const sorted = withWeather.sort((a, b) => b.score - a.score);
      setRecommended(sorted.slice(0, 5));
      setLoading(false);
    };
    load();
  }, [spots]);

  if (spots.length === 0) return null;

  return (
    <div className="absolute top-3 right-3 z-[1000] w-64 sm:w-72 max-h-[45vh] overflow-hidden">
      <div className="glass-card rounded-2xl border border-white/10 shadow-xl overflow-hidden">
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full px-4 py-3 flex items-center justify-between bg-white/5 hover:bg-white/10 transition"
        >
          <span className="font-semibold text-white text-sm flex items-center gap-2">
            <Flame size={16} className="text-amber-400" />
            Cadangan & Trending
          </span>
          {expanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
        </button>
        {expanded && (
          <div className="p-3 space-y-3 max-h-[45vh] overflow-y-auto">
            {/* Recommended now - best fishing score */}
            <div>
              <h4 className="text-xs font-medium text-slate-500 uppercase mb-2">Masa sesuai sekarang</h4>
              {loading ? (
                <p className="text-xs text-slate-500">Memuatkan...</p>
              ) : (
                <div className="space-y-1.5">
                  {recommended.slice(0, 3).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onSpotClick(s)}
                      className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-white text-sm truncate">{s.name}</span>
                        <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs ${
                          getFishingScoreLabel(s.score) === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                          getFishingScoreLabel(s.score) === 'moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'
                        }`}>
                          {s.score}/100
                        </span>
                      </div>
                      <div className="flex gap-1.5 mt-1">
                        <span className="text-xs text-slate-500">{t('spotTypes.' + s.type)}</span>
                        {userLocation && (
                          <span className="text-xs text-slate-500">
                            • {haversineKm(userLocation.lat, userLocation.lng, s.lat, s.lng).toFixed(1)} km
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Trending - hot spots */}
            <div>
              <h4 className="text-xs font-medium text-slate-500 uppercase mb-2">Trending hari ini</h4>
              <div className="space-y-1.5">
                {hotSpots.slice(0, 3).map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => onSpotClick(s)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-white text-sm truncate">#{i + 1} {s.name}</span>
                      <span className="flex-shrink-0 px-2 py-0.5 rounded-full text-xs bg-accent-blue/20 text-accent-light">
                        {s.pancingScore}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{t('spotTypes.' + s.type)}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
