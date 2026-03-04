import { useEffect, useState } from 'react';
import { TileLayer } from 'react-leaflet';

const RAINVIEWER_API = 'https://api.rainviewer.com/public/weather-maps.json';

/**
 * RainViewer radar overlay - real precipitation data for Malaysia
 * Like Ridercast: https://ridercast.onrender.com/
 * API: https://www.rainviewer.com/ua/api/weather-maps-api.html
 */
export default function MapRadarOverlay() {
  const [radarUrl, setRadarUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchRadar = async () => {
      try {
        const res = await fetch(RAINVIEWER_API);
        const data = await res.json();
        if (cancelled) return;
        const frames = data.radar?.past;
        if (frames?.length) {
          const latest = frames[frames.length - 1];
          const url = `${data.host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`;
          setRadarUrl(url);
        }
      } catch {
        if (!cancelled) setRadarUrl(null);
      }
    };
    fetchRadar();
    const interval = setInterval(fetchRadar, 10 * 60 * 1000); // refresh every 10 min
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (!radarUrl) return null;

  return (
    <TileLayer
      url={radarUrl}
      opacity={0.65}
      zIndex={450}
      attribution='Radar © RainViewer'
    />
  );
}
