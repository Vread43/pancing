import { useTranslation } from 'react-i18next';

interface FishSpottedBadgeProps {
  fishTypes: string[];
  compact?: boolean;
}

export default function FishSpottedBadge({ fishTypes, compact }: FishSpottedBadgeProps) {
  const { t } = useTranslation();
  if (!fishTypes?.length) return null;

  return (
    <div className={compact ? 'space-y-1' : 'space-y-2'}>
      <div className="flex items-center gap-1.5">
        <span className="text-emerald-400 text-xs font-medium">🐟</span>
        <span className="text-xs font-medium text-slate-400">
          {t('dashboard.fishSpotted')}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {fishTypes.map((f) => (
          <span
            key={f}
            className={`rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 ${
              compact ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
            }`}
          >
            {t('fish.' + f)}
          </span>
        ))}
      </div>
    </div>
  );
}
