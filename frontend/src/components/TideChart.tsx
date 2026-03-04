import { useMemo } from 'react';
import { getTideDataForToday } from '../lib/tide';

export default function TideChart() {
  const data = useMemo(() => getTideDataForToday(), []);

  const maxH = Math.max(...data.map((d) => d.height));
  const minH = Math.min(...data.map((d) => d.height));
  const range = maxH - minH || 1;

  return (
    <div className="glass-card rounded-2xl p-4">
      <h4 className="font-medium text-accent-light text-sm mb-3">🌊 Air Pasang (Hari Ini)</h4>
      <div className="h-24 flex items-end gap-0.5">
        {data.map((d, i) => (
          <div
            key={i}
            className="flex-1 flex flex-col items-center gap-0.5"
            title={`${d.time}: ${d.height}m`}
          >
            <div
              className="w-full rounded-t min-h-[4px] bg-accent-blue/60 transition"
              style={{ height: `${((d.height - minH) / range) * 80 + 10}%` }}
            />
            {i % 3 === 0 && (
              <span className="text-[10px] text-slate-500">{d.time}</span>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-2">Data simulasi. Sambung API pasang surut akan datang.</p>
    </div>
  );
}
