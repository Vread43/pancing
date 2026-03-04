import { useTranslation } from 'react-i18next';
import { Search, MapPin, X } from 'lucide-react';

interface MapSearchBarProps {
  value: string;
  onChange: (v: string) => void;
  onNearMeClick: () => void;
  showNearMe: boolean;
}

export default function MapSearchBar({ value, onChange, onNearMeClick, showNearMe }: MapSearchBarProps) {
  const { t } = useTranslation();
  return (
    <div className="flex gap-3">
      <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl glass-card border border-white/10">
        <Search size={18} className="text-slate-500 flex-shrink-0" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('map.searchPlaceholder')}
          className="flex-1 min-w-0 bg-transparent py-0.5 text-white placeholder-slate-500 focus:outline-none text-sm"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <button
        onClick={onNearMeClick}
        className={`flex-shrink-0 px-4 py-3 rounded-xl text-sm font-medium transition flex items-center gap-2 ${
          showNearMe ? 'bg-accent-blue/40 text-accent-light' : 'glass-card border border-white/10 text-slate-400 hover:text-white'
        }`}
      >
        <MapPin size={18} />
        {t('map.nearMe')}
      </button>
    </div>
  );
}
