import { useTranslation } from 'react-i18next';
import type { WeatherData } from '../lib/api';

interface WeatherOverlayProps {
  weather: WeatherData;
  compact?: boolean;
}

export default function WeatherOverlay({ weather, compact }: WeatherOverlayProps) {
  const { t } = useTranslation();

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        <span className="px-3 py-1 rounded-full text-xs bg-white/10">🌡️ {weather.temp}°C</span>
        <span className="px-3 py-1 rounded-full text-xs bg-white/10">🌧️ {weather.rainProbability}%</span>
        <span className="px-3 py-1 rounded-full text-xs bg-white/10">💨 {weather.windSpeed} km/h</span>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-4 space-y-2">
      <h4 className="font-medium text-accent-light text-sm">{t('map.weather')}</h4>
      <div className="flex flex-wrap gap-2">
        <span className="px-3 py-1.5 rounded-full text-sm bg-white/10 text-white">
          🌡️ {weather.temp}°C
        </span>
        <span className="px-3 py-1.5 rounded-full text-sm bg-white/10 text-white">
          🌧️ {weather.rainProbability}%
        </span>
        <span className="px-3 py-1.5 rounded-full text-sm bg-white/10 text-white">
          💨 {weather.windSpeed} km/h
        </span>
      </div>
    </div>
  );
}
