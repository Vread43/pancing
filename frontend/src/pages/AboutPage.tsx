import { useTranslation } from 'react-i18next';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="glass-card rounded-3xl p-8 space-y-6">
        <h1 className="text-2xl font-bold text-white">{t('about.title')}</h1>
        <p className="text-slate-300 leading-relaxed">{t('about.description')}</p>
        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
          <span className="px-4 py-2 rounded-full text-sm bg-white/10">Peta Spot</span>
          <span className="px-4 py-2 rounded-full text-sm bg-white/10">Cuaca Masa Nyata</span>
          <span className="px-4 py-2 rounded-full text-sm bg-white/10">Jenis Ikan</span>
          <span className="px-4 py-2 rounded-full text-sm bg-white/10">Lepak Mode</span>
        </div>
      </div>
    </div>
  );
}
