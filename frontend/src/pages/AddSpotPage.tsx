import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AddSpotMap from '../components/AddSpotMap';
import { api, SpotType } from '../lib/api';
import { FISH_OPTIONS } from '../lib/fish';

const SPOT_TYPES: SpotType[] = ['sungai', 'laut', 'kolam', 'lombong', 'jetty'];
const ROAD_ACCESS = ['car', '4x4', 'walk', 'boat'] as const;
const SAFETY_OPTIONS = ['strong_current', 'crocodile', 'private', 'slippery_rocks'] as const;

export default function AddSpotPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState<SpotType>('sungai');
  const [description, setDescription] = useState('');
  const [fishTypes, setFishTypes] = useState<string[]>([]);
  const [topSpecies, setTopSpecies] = useState('');
  const [safetyWarnings, setSafetyWarnings] = useState<string[]>([]);
  const [roadAccess, setRoadAccess] = useState<string>('');
  const [radius, setRadius] = useState(500);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [regionBoundary, setRegionBoundary] = useState<[number, number][] | null>(null);
  const [regionMode, setRegionMode] = useState<'point' | 'polygon'>('point');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleFish = (id: string) => {
    setFishTypes((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const toggleSafety = (id: string) => {
    setSafetyWarnings((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const hasRegion = (regionBoundary && regionBoundary.length >= 3) || position;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const hasPolygon = regionBoundary && regionBoundary.length >= 3;
    const hasPoint = position;
    if (!hasPolygon && !hasPoint) {
      setError(t('addSpot.pickLocation'));
      return;
    }
    if (!name.trim()) {
      setError('Nama spot diperlukan');
      return;
    }
    setSubmitting(true);
    try {
      const lat = hasPolygon ? regionBoundary![0][0] : position!.lat;
      const lng = hasPolygon ? regionBoundary![0][1] : position!.lng;
      const spot = await api.spots.create({
        name: name.trim(),
        lat,
        lng,
        radius,
        regionBoundary: hasPolygon ? regionBoundary! : undefined,
        type,
        description: description.trim() || undefined,
        fishTypes: fishTypes.length ? fishTypes : undefined,
        topSpecies: topSpecies.trim() || undefined,
        safetyWarnings: safetyWarnings.length ? safetyWarnings : undefined,
        roadAccess: roadAccess || undefined,
      });
      navigate('/spot/' + spot.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah spot');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold text-white">{t('addSpot.title')}</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.name')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('addSpot.namePlaceholder')}
              className="w-full px-5 py-3 rounded-full bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/20 transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.type')}
            </label>
            <div className="flex flex-wrap gap-2">
              {SPOT_TYPES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setType(st)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                    type === st
                      ? 'bg-accent-blue/40 text-accent-light border border-accent-blue/50'
                      : 'bg-white/5 text-slate-400 border border-white/10 hover:border-white/20'
                  }`}
                >
                  {t('spotTypes.' + st)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.fishTypes')}
            </label>
            <div className="flex flex-wrap gap-2">
              {FISH_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => toggleFish(f.id)}
                  className={`px-4 py-2 rounded-full text-sm transition ${
                    fishTypes.includes(f.id)
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-white/5 text-slate-400 border border-white/10 hover:border-white/20'
                  }`}
                >
                  {t('fish.' + f.id)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.lubukRegion')}
            </label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => { setRegionMode('point'); setRegionBoundary(null); }}
                className={`px-4 py-2 rounded-full text-sm ${regionMode === 'point' ? 'bg-accent-blue/40 text-accent-light' : 'bg-white/5 text-slate-400'}`}
              >
                {t('addSpot.radiusMode')}
              </button>
              <button
                type="button"
                onClick={() => { setRegionMode('polygon'); setPosition(null); }}
                className={`px-4 py-2 rounded-full text-sm ${regionMode === 'polygon' ? 'bg-accent-blue/40 text-accent-light' : 'bg-white/5 text-slate-400'}`}
              >
                {t('addSpot.drawPolygon')}
              </button>
            </div>
            {regionMode === 'point' && (
              <div className="mb-2">
                <span className="text-xs text-slate-400">{t('addSpot.radius')} — {radius}m</span>
                <input
                  type="range"
                  min={100}
                  max={2000}
                  step={100}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full h-2 rounded-full accent-accent-blue mt-1"
                />
              </div>
            )}
            {regionMode === 'polygon' && (
              <div className="flex gap-2 mb-2">
                <span className="text-xs text-slate-400">
                  {regionBoundary?.length || 0} {t('addSpot.points')} (min 3)
                </span>
                {regionBoundary && regionBoundary.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRegionBoundary(null)}
                    className="text-xs text-red-400 hover:underline"
                  >
                    {t('addSpot.clear')}
                  </button>
                )}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('roadAccess.title')}
            </label>
            <div className="flex flex-wrap gap-2">
              {ROAD_ACCESS.map((ra) => (
                <button
                  key={ra}
                  type="button"
                  onClick={() => setRoadAccess(roadAccess === ra ? '' : ra)}
                  className={`px-4 py-2 rounded-full text-sm transition ${
                    roadAccess === ra ? 'bg-accent-blue/40 text-accent-light' : 'bg-white/5 text-slate-400 border border-white/10'
                  }`}
                >
                  {ra === 'car' && '🚗'} {ra === '4x4' && '🛻'} {ra === 'walk' && '🚶'} {ra === 'boat' && '🚤'}
                  {' '}{t('roadAccess.' + ra)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('safety.title')}
            </label>
            <div className="flex flex-wrap gap-2">
              {SAFETY_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSafety(s)}
                  className={`px-4 py-2 rounded-full text-sm transition ${
                    safetyWarnings.includes(s) ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-slate-400 border border-white/10'
                  }`}
                >
                  {s === 'strong_current' && '🌊'} {s === 'crocodile' && '🐊'} {s === 'private' && '🚫'} {s === 'slippery_rocks' && '🪨'}
                  {' '}{t('safety.' + s)}
                </button>
              ))}
            </div>
          </div>
          {fishTypes.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Most caught here (optional)
              </label>
              <select
                value={topSpecies}
                onChange={(e) => setTopSpecies(e.target.value)}
                className="w-full px-5 py-3 rounded-full bg-white/5 border border-white/10 text-white focus:outline-none focus:border-accent-blue/50"
              >
                <option value="">— Pilih —</option>
                {fishTypes.map((f) => (
                  <option key={f} value={f}>{t('fish.' + f)}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.description')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('addSpot.descriptionPlaceholder')}
              rows={3}
              className="w-full px-5 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent-blue/50 resize-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('addSpot.pickLocation')}
            </label>
            <div className="h-56 sm:h-72 rounded-xl sm:rounded-2xl overflow-hidden border border-white/10">
              <AddSpotMap
                center={[4.2105, 101.9758]}
                zoom={7}
                radius={radius}
                position={position}
                regionBoundary={regionBoundary}
                mode={regionMode}
                onPositionChange={setPosition}
                onRegionBoundaryChange={setRegionBoundary}
              />
            </div>
            {(position || (regionBoundary && regionBoundary.length > 0)) && (
              <p className="text-xs text-slate-400 mt-2">
                {position
                  ? `Lat: ${position.lat.toFixed(5)}, Lng: ${position.lng.toFixed(5)}`
                  : `${regionBoundary!.length} vertices`}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="px-4 py-2 rounded-full bg-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !hasRegion}
          className="w-full py-4 rounded-full bg-accent-blue hover:bg-accent-light text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Menghantar...' : t('addSpot.submit')}
        </button>
      </form>
    </div>
  );
}
