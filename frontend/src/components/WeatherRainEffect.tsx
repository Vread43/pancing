import { useMemo } from 'react';

interface WeatherRainEffectProps {
  intensity?: 'light' | 'medium' | 'heavy';
  fullMap?: boolean; // more drops for full map overlay
  className?: string;
}

export default function WeatherRainEffect({ intensity = 'medium', fullMap = false, className = '' }: WeatherRainEffectProps) {
  const drops = useMemo(() => {
    let count = intensity === 'heavy' ? 40 : intensity === 'medium' ? 25 : 12;
    if (fullMap) count = intensity === 'heavy' ? 120 : intensity === 'medium' ? 80 : 45;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 4.2) % 100}%`,
      top: `${-(i % 20) * 5}%`,
      delay: `${(i * 0.02) % 2}s`,
      duration: 0.8 + (i % 7) * 0.2,
    }));
  }, [intensity, fullMap]);

  return (
    <div className={`weather-rain-drops ${className}`}>
      {drops.map((d) => (
        <div
          key={d.id}
          className="rain-drop"
          style={{
            left: d.left,
            top: d.top,
            animationDelay: d.delay,
            animationDuration: `${d.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
