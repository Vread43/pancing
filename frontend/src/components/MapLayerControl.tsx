import { Moon, Satellite, Map as MapIcon, Mountain, CloudRain } from 'lucide-react';

interface MapLayerControlProps {
  layer: string;
  onLayerChange: (l: 'dark' | 'satellite' | 'standard' | 'terrain') => void;
  showRadar?: boolean;
  onRadarToggle?: () => void;
}

export default function MapLayerControl({ layer, onLayerChange, showRadar, onRadarToggle }: MapLayerControlProps) {
  const layers = [
    { id: 'dark' as const, Icon: Moon, label: 'Gelap' },
    { id: 'satellite' as const, Icon: Satellite, label: 'Satelit' },
    { id: 'standard' as const, Icon: MapIcon, label: 'Peta' },
    { id: 'terrain' as const, Icon: Mountain, label: 'Tanah' },
  ];
  return (
    <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-2">
      <div className="flex gap-1 glass-card rounded-xl px-2 py-2 border border-white/10">
        {layers.map(({ id, Icon, label }) => (
          <button
            key={id}
            onClick={() => onLayerChange(id)}
            title={label}
            className={`p-2 rounded-lg transition ${
              layer === id
                ? 'bg-accent-blue/40 text-accent-light'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
      {onRadarToggle && (
        <button
          onClick={onRadarToggle}
          title="Radar hujan (RainViewer)"
          className={`flex items-center gap-2 px-3 py-2 rounded-xl glass-card border border-white/10 transition ${
            showRadar ? 'bg-accent-blue/40 text-accent-light' : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <CloudRain size={18} />
          <span className="text-xs font-medium">Radar</span>
        </button>
      )}
    </div>
  );
}
