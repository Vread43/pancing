import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, Spot } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { haversineKm, isGoodFishingTime, weatherScore, calcPancingScore } from '../lib/utils';

interface SpotWithWeather extends Spot {
  distanceKm: number;
  weather: WeatherData | null;
  score: number;
}

interface NearMeSuggestionsProps {
  spots: Spot[];
  onSpotClick?: (spot: Spot) => void;
  filterType?: string; // e.g. 'sungai' for river only
}

export default function NearMeSuggestions({
  spots,
  onSpotClick,
  filterType,
}: NearMeSuggestionsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [suggestions, setSuggestions] = useState<SpotWithWeather[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setError('Location denied');
        setLoading(false);
      }
    );
  }, []);

  useEffect(() => {
    if (!userLoc) return;
    if (spots.length === 0) {
      setLoading(false);
      return;
    }
    let filtered = filterType
      ? spots.filter((s) => s.type === filterType)
      : spots;
    if (filtered.length === 0 && filterType) filtered = spots;
    const withDistance = filtered.map((s) => ({
      ...s,
      distanceKm: haversineKm(userLoc.lat, userLoc.lng, s.lat, s.lng),
    }));
    const sorted = [...withDistance].sort((a, b) => a.distanceKm - b.distanceKm);
    const top = sorted.slice(0, 5);

    const load = async () => {
      const results: SpotWithWeather[] = [];
      for (const spot of top) {
        try {
          const weather = await api.weather.get(spot.lat, spot.lng);
          const pancingScore = calcPancingScore(spot);
          const weatherScoreVal = weatherScore(weather.rainProbability, weather.windSpeed);
          const distanceScore = 100 - Math.min(spot.distanceKm * 5, 50);
          const score = (pancingScore / 2) + (weatherScoreVal * 0.3) + (distanceScore * 0.2);
          results.push({ ...spot, weather, score });
        } catch {
          results.push({ ...spot, weather: null, score: calcPancingScore(spot) - spot.distanceKm });
        }
      }
      results.sort((a, b) => b.score - a.score);
      setSuggestions(results);
      setLoading(false);
    };
    load();
  }, [userLoc, spots, filterType]);

  const goodTime = isGoodFishingTime();

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-4">
        <p className="text-slate-400 text-sm">Loading locations...</p>
      </div>
    );
  }
  if (error || suggestions.length === 0) {
    return null;
  }

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <div>
        <h3 className="font-semibold text-white text-sm">{t('map.nearMe')}</h3>
        <p className="text-xs text-slate-400">{t('map.nearMeDesc')}</p>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {suggestions.map((s, i) => (
          <button
            key={s.id}
            onClick={() => {
              if (onSpotClick) {
                onSpotClick(s);
              } else {
                navigate('/spot/' + s.id);
              }
            }}
            className="w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition flex flex-col gap-1"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-white text-sm truncate">{s.name}</span>
              <span className="text-xs text-slate-500 flex-shrink-0 ml-2">
                {s.distanceKm.toFixed(1)} km
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-full text-xs bg-accent-blue/20 text-accent-light">
                {t('dashboard.pancingScore')}: {calcPancingScore(s)}
              </span>
              {s.weather && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-white/10">
                  🌡️ {s.weather.temp}°C • 💨 {s.weather.windSpeed} km/h
                </span>
              )}
              {i === 0 && s.weather && s.weather.rainProbability < 30 && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-400">
                  {t('map.bestPick')}
                </span>
              )}
              {goodTime && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-400">
                  {t('map.goodTime')}
                </span>
              )}
            </div>
            {s.fishTypes && s.fishTypes.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {s.fishTypes.slice(0, 4).map((f) => (
                  <span key={f} className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/15 text-emerald-400">
                    {t('fish.' + f)}
                  </span>
                ))}
                {s.fishTypes.length > 4 && <span className="text-xs text-slate-500">+{s.fishTypes.length - 4}</span>}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
