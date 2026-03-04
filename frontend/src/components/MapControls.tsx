import { Spot } from '../lib/api';
import { Navigation } from 'lucide-react';

interface MapControlsProps {
  onRefresh: () => void;
  refreshing: boolean;
  selectedSpot: Spot | null;
  userLocation?: { lat: number; lng: number } | null;
}

export default function MapControls({ onRefresh, refreshing, selectedSpot, userLocation }: MapControlsProps) {
  const directionsUrl = selectedSpot && userLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${selectedSpot.lat},${selectedSpot.lng}`
    : selectedSpot
      ? `https://www.google.com/maps/dir/?api=1&destination=${selectedSpot.lat},${selectedSpot.lng}`
      : null;

  return (
    <div className="absolute bottom-16 right-4 z-[1000] flex flex-col gap-2">
      {directionsUrl && (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-11 h-11 rounded-xl glass-card border border-white/10 flex items-center justify-center shadow-lg hover:bg-white/10 transition"
          title="Get directions"
        >
          <Navigation size={20} />
        </a>
      )}
    </div>
  );
}
