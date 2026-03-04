import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import type { DashboardStats, SpotWithScore, FishOverviewItem } from '../lib/api';
import FishSpottedBadge from '../components/FishSpottedBadge';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [hotSpots, setHotSpots] = useState<SpotWithScore[]>([]);
  const [fishOverview, setFishOverview] = useState<FishOverviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboard.stats(),
      api.dashboard.hotSpots(),
      api.dashboard.fishOverview(),
    ])
      .then(([s, h, f]) => {
        setStats(s);
        setHotSpots(h);
        setFishOverview(f);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-white/10 rounded" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white/10 rounded-2xl" />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="h-64 bg-white/10 rounded-2xl" />
            <div className="h-64 bg-white/10 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: t('dashboard.totalSpots'), value: stats.totalSpots, icon: '📍' },
        { label: t('dashboard.verifiedSpots'), value: stats.verifiedSpots, icon: '✓' },
        { label: t('dashboard.competitions'), value: stats.competitions, icon: '🏆' },
        { label: t('dashboard.activeAnglers'), value: stats.activeAnglers, icon: '👥' },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">{t('dashboard.title')}</h1>
        <p className="text-slate-400 text-sm mt-1">{t('app.tagline')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="glass-card rounded-2xl p-4 sm:p-5 border border-white/5"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">{card.label}</span>
              <span className="text-2xl">{card.icon}</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Hot Spots */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            🔥 {t('dashboard.hotSpots')}
          </h2>
          {hotSpots.length === 0 ? (
            <EmptyState
              icon="📍"
              title={t('dashboard.noData')}
              description="Tiada spot lagi. Tambah spot pertama!"
              action={
                <Link
                  to="/add-spot"
                  className="px-4 py-2 rounded-full bg-accent-blue/40 text-accent-light text-sm font-medium"
                >
                  {t('nav.addSpot')}
                </Link>
              }
            />
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {hotSpots.map((spot, i) => (
                <Link
                  key={spot.id}
                  to={'/spot/' + spot.id}
                  className="block p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-sm font-mono w-5">#{i + 1}</span>
                        <span className="font-medium text-white truncate">{spot.name}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-accent-blue/20 text-accent-light">
                          {t('dashboard.pancingScore')}: {spot.pancingScore}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-xs bg-white/10">
                          {t('spotTypes.' + spot.type)}
                        </span>
                      </div>
                      {spot.fishTypes && spot.fishTypes.length > 0 && (
                        <div className="mt-2">
                          <FishSpottedBadge fishTypes={spot.fishTypes} compact />
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link
            to="/"
            className="mt-4 block text-center py-2 text-sm text-accent-light hover:underline"
          >
            {t('dashboard.viewMap')} →
          </Link>
        </div>

        {/* Fish Overview */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            🐟 {t('dashboard.fishOverview')}
          </h2>
          {fishOverview.length === 0 ? (
            <EmptyState
              icon="🐟"
              title={t('dashboard.noData')}
              description="Tiada data ikan. Tambah spot dengan jenis ikan!"
            />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {fishOverview.map((item) => (
                <div
                  key={item.fish}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                >
                  <span className="font-medium text-white">{t('fish.' + item.fish)}</span>
                  <span className="text-slate-400 text-sm">{item.count} spots</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
