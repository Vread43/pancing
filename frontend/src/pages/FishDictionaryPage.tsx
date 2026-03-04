import { useState } from 'react';
import { FISH_DICTIONARY } from '../lib/fishDictionary';

export default function FishDictionaryPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = FISH_DICTIONARY.filter(
    (f) =>
      f.nameMs.toLowerCase().includes(search.toLowerCase()) ||
      f.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      (f.scientific || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">🐟 Kamus Ikan Malaysia</h1>
        <p className="text-slate-400 text-sm mt-1">Maklumat spesies ikan untuk kaki pancing</p>
      </div>

      <div className="relative mb-6">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari ikan (nama, saintifik)..."
          className="w-full pl-12 pr-4 py-3 rounded-full bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent-blue/50"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((fish) => (
          <div
            key={fish.id}
            onClick={() => setSelected(selected === fish.id ? null : fish.id)}
            className="glass-card rounded-2xl p-4 cursor-pointer hover:bg-white/10 transition border border-white/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-white">{fish.nameMs}</h3>
                <p className="text-sm text-slate-400">{fish.nameEn}</p>
                {fish.scientific && (
                  <p className="text-xs text-slate-500 italic mt-0.5">{fish.scientific}</p>
                )}
              </div>
              <span className="text-2xl">🐟</span>
            </div>
            {selected === fish.id && (
              <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-sm">
                <div>
                  <span className="text-slate-500">Habitat:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {fish.habitat.map((h) => (
                      <span key={h} className="px-2 py-0.5 rounded-full bg-accent-blue/20 text-accent-light text-xs">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Umpan:</span>
                  <p className="text-slate-300">{fish.bait.join(', ')}</p>
                </div>
                <div>
                  <span className="text-slate-500">Kaedah:</span>
                  <p className="text-slate-300">{fish.method.join(', ')}</p>
                </div>
                {fish.notes && (
                  <p className="text-slate-400 italic">{fish.notes}</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="text-center text-slate-500 py-8">Tiada hasil carian</p>
      )}
    </div>
  );
}
