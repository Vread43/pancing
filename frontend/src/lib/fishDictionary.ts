// Fish dictionary - detailed info for Malaysian species
export interface FishEntry {
  id: string;
  nameMs: string;
  nameEn: string;
  scientific?: string;
  habitat: string[];
  bait: string[];
  method: string[];
  notes?: string;
  image?: string;
}

export const FISH_DICTIONARY: FishEntry[] = [
  { id: 'tilapia', nameMs: 'Tilapia', nameEn: 'Tilapia', scientific: 'Oreochromis spp.', habitat: ['kolam', 'sungai', 'lombong'], bait: ['cacing', 'pelet', 'umpan komersial'], method: ['casting', 'bottom'], notes: 'Ikan air tawar paling biasa. Boleh dijumpai di kebanyakan kolam.' },
  { id: 'patin', nameMs: 'Patin', nameEn: 'Silver Catfish', scientific: 'Pangasius spp.', habitat: ['sungai', 'kolam', 'laut'], bait: ['cacing', 'udang', 'pelet'], method: ['bottom', 'casting'], notes: 'Ikan sungai popular. Daging lembut.' },
  { id: 'toman', nameMs: 'Toman', nameEn: 'Giant Snakehead', scientific: 'Channa micropeltes', habitat: ['sungai', 'laut', 'kolam'], bait: ['umpan hidup', 'lure', 'katak'], method: ['casting', 'lure'], notes: 'Pemangsa ganas. Popular di Tasik Kenyir dan Temenggor.' },
  { id: 'haruan', nameMs: 'Haruan', nameEn: 'Snakehead', scientific: 'Channa striata', habitat: ['sungai', 'kolam', 'paya'], bait: ['cacing', 'umpan hidup', 'katak'], method: ['casting', 'bottom'], notes: 'Spesies snakehead lebih kecil. Tahan lasak.' },
  { id: 'keli', nameMs: 'Keli', nameEn: 'Catfish', scientific: 'Clarias spp.', habitat: ['sungai', 'kolam', 'lombong'], bait: ['cacing', 'ayam', 'pelet'], method: ['bottom'], notes: 'Ikan dasar. Aktif malam.' },
  { id: 'baung', nameMs: 'Baung', nameEn: 'Mystus', scientific: 'Mystus spp.', habitat: ['sungai', 'laut'], bait: ['cacing', 'udang', 'pelet'], method: ['bottom', 'casting'], notes: 'Sering di sungai dan tasik.' },
  { id: 'kelah', nameMs: 'Kelah', nameEn: 'Mahseer', scientific: 'Tor tambroides', habitat: ['sungai'], bait: ['umpan semula jadi', 'buah'], method: ['casting'], notes: 'Ikan sungai bernilai tinggi. Perlu pemuliharaan.' },
  { id: 'sebarau', nameMs: 'Sebarau', nameEn: 'Hampala Barb', scientific: 'Hampala macrolepidota', habitat: ['sungai', 'laut'], bait: ['lure', 'umpan hidup'], method: ['casting', 'lure'], notes: 'Pemangsa. Popular untuk lure fishing.' },
  { id: 'lampam', nameMs: 'Lampam', nameEn: 'Silver Barb', scientific: 'Barbonymus gonionotus', habitat: ['sungai', 'kolam'], bait: ['cacing', 'pelet', 'umpan'], method: ['casting', 'bottom'], notes: 'Ikan kawanan. Mudah dipancing.' },
  { id: 'sepat', nameMs: 'Sepat', nameEn: 'Gourami', scientific: 'Trichopodus spp.', habitat: ['sungai', 'kolam', 'paya'], bait: ['cacing', 'pelet'], method: ['casting'], notes: 'Ikan air tawar kecil.' },
  { id: 'siakap', nameMs: 'Siakap', nameEn: 'Sea Bass', scientific: 'Lates calcarifer', habitat: ['jetty', 'laut', 'muara'], bait: ['udang', 'sotong', 'umpan hidup'], method: ['casting', 'bottom', 'lure'], notes: 'Ikan laut popular. Boleh di jetty.' },
  { id: 'gelama', nameMs: 'Gelama', nameEn: 'Croaker', scientific: 'Johnius spp.', habitat: ['jetty', 'laut'], bait: ['udang', 'cacing laut'], method: ['bottom'], notes: 'Ikan dasar laut.' },
  { id: 'bawal', nameMs: 'Bawal', nameEn: 'Pomfret', scientific: 'Pampus argenteus', habitat: ['laut', 'jetty'], bait: ['udang', 'sotong'], method: ['bottom', 'casting'], notes: 'Ikan laut bernilai.' },
  { id: 'cencaru', nameMs: 'Cencaru', nameEn: 'Mackerel', scientific: 'Rastrelliger spp.', habitat: ['laut', 'jetty'], bait: ['umpan hidup', 'sotong'], method: ['casting', 'jigging'], notes: 'Ikan pelagik. Bergerak pantas.' },
  { id: 'kerapu', nameMs: 'Kerapu', nameEn: 'Grouper', scientific: 'Epinephelus spp.', habitat: ['laut', 'jetty'], bait: ['udang', 'sotong', 'umpan hidup'], method: ['bottom'], notes: 'Ikan dasar. Tinggal di struktur.' },
  { id: 'jenahak', nameMs: 'Jenahak', nameEn: 'Golden Snapper', scientific: 'Lutjanus johnii', habitat: ['laut'], bait: ['udang', 'umpan hidup'], method: ['bottom', 'casting'], notes: 'Ikan laut merah.' },
  { id: 'kembung', nameMs: 'Kembung', nameEn: 'Mackerel', scientific: 'Rastrelliger kanagurta', habitat: ['laut'], bait: ['sotong', 'umpan'], method: ['casting'], notes: 'Ikan pelagik kecil.' },
  { id: 'tenggiri', nameMs: 'Tenggiri', nameEn: 'Spanish Mackerel', scientific: 'Scomberomorus spp.', habitat: ['laut', 'jetty'], bait: ['umpan hidup', 'lure'], method: ['trolling', 'casting'], notes: 'Pemangsa pantas. Popular di jetty.' },
  { id: 'pari', nameMs: 'Pari', nameEn: 'Stingray', scientific: 'Dasyatis spp.', habitat: ['laut', 'muara'], bait: ['udang', 'sotong'], method: ['bottom'], notes: 'Ikan dasar. Berhati-hati dengan ekor.' },
  { id: 'ikan_merah', nameMs: 'Ikan Merah', nameEn: 'Red Snapper', scientific: 'Lutjanus spp.', habitat: ['laut'], bait: ['udang', 'sotong'], method: ['bottom'], notes: 'Ikan laut popular untuk masakan.' },
];
