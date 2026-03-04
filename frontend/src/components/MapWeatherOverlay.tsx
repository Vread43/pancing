import { useEffect, useState, useCallback, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { Wind, CloudRain, ChevronDown, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import type { WeatherData } from '../lib/api';
import { calcFishingScore, getFishingScoreLabel } from '../lib/fishingScore';
import WeatherRainEffect from './WeatherRainEffect';

export default function MapWeatherOverlay() {
  const map = useMap();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [bounds, setBounds] = useState<{ sw: { lat: number; lng: number }; ne: { lat: number; lng: number } } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const fetchWeatherForBounds = useCallback(async (b: { sw: { lat: number; lng: number }; ne: { lat: number; lng: number } }) => {
    setLoading(true);
    try {
      const res = await api.weather.getBounds(b.sw, b.ne);
      setWeather(res.center ?? { temp: res.avgTemp, rainProbability: res.avgRainProbability, windSpeed: 0 });
    } catch {
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onMoveEnd = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        const b = map.getBounds();
        setBounds({
          sw: { lat: b.getSouthWest().lat, lng: b.getSouthWest().lng },
          ne: { lat: b.getNorthEast().lat, lng: b.getNorthEast().lng },
        });
      }, 400);
    };
    onMoveEnd();
    map.on('moveend', onMoveEnd);
    return () => {
      map.off('moveend', onMoveEnd);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [map]);

  useEffect(() => {
    if (bounds) fetchWeatherForBounds(bounds);
  }, [bounds, fetchWeatherForBounds]);

  if (!weather && !loading) return null;

  const score = weather ? calcFishingScore(weather, 0, 'sungai') : 0;
  const label = getFishingScoreLabel(score);
  const showRain = weather && weather.rainProbability > 20;
  const rainIntensity = weather && weather.rainProbability > 60 ? 'heavy' : weather && weather.rainProbability > 35 ? 'medium' : 'light';

  return (
    <>
      {/* Full-map rain overlay when raining - real animation */}
      {showRain && (
        <div className="map-rain-overlay absolute inset-0 z-[400]">
          <WeatherRainEffect intensity={rainIntensity} fullMap />
        </div>
      )}
    <div className="absolute top-4 left-4 z-[1000]">
      <div className="glass-card rounded-xl border border-white/10 shadow-xl overflow-hidden min-w-[140px]">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition"
        >
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Cuaca</span>
          {collapsed ? <ChevronRight size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
        </button>
        {!collapsed && (
          <div className="px-3 pb-3 pt-0 relative overflow-hidden">
            {showRain && (
              <div className="absolute inset-0 rounded-b-2xl">
                <WeatherRainEffect intensity={rainIntensity} />
              </div>
            )}
            <div className="relative z-10">
              {loading && <span className="text-xs text-slate-500 animate-pulse">Memuatkan...</span>}
              {weather && (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl font-bold text-white">{weather.temp}°C</span>
                    <div className="flex flex-col gap-0.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Wind size={12} /> {weather.windSpeed} km/h
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CloudRain size={12} /> {weather.rainProbability}%
                      </span>
                    </div>
                  </div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                    label === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                    label === 'moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {score}/100 {label === 'good' ? 'Masa sesuai' : label === 'moderate' ? 'Sederhana' : 'Kurang sesuai'}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
