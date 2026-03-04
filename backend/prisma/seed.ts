import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Real Malaysian fishing spots - coordinates from public sources
const SPOTS = [
  // Lakes & Reservoirs
  { name: 'Tasik Kenyir', lat: 5.0167, lng: 102.8833, radius: 1200, type: 'laut' as const, description: 'Tasik buatan terbesar di Asia Tenggara. Toman, kelah, sebarau, baung.', spotterCount: 8, fishTypes: ['toman', 'baung', 'haruan', 'kelah', 'sebarau'], topSpecies: 'toman', roadAccess: 'boat', safetyWarnings: [] },
  { name: 'Tasik Temenggor', lat: 5.3167, lng: 101.3667, radius: 1000, type: 'laut' as const, description: 'Tasik kedua terbesar di Semenanjung. Toman gergasi, sebarau.', spotterCount: 6, fishTypes: ['toman', 'sebarau', 'kelah', 'baung'], topSpecies: 'toman', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Tasik Biru Kundang', lat: 3.2500, lng: 101.5257, radius: 400, type: 'kolam' as const, description: 'Kolam di Gombak, Selangor. Peacock bass, climbing perch.', spotterCount: 4, fishTypes: ['tilapia', 'keli', 'lampam'], topSpecies: 'tilapia', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Empangan Air Kuning', lat: 3.2333, lng: 101.6500, radius: 500, type: 'kolam' as const, description: '36km dari KL. Pacu fishing, catch-and-release.', spotterCount: 3, fishTypes: ['patin', 'tilapia', 'keli'], topSpecies: 'patin', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Tasik Beris', lat: 5.7333, lng: 100.7333, radius: 600, type: 'laut' as const, description: 'Tasik di Kedah. Toman, sebarau.', spotterCount: 4, fishTypes: ['toman', 'sebarau', 'baung'], topSpecies: 'toman', roadAccess: 'car', safetyWarnings: [] },
  // Rivers
  { name: 'Sungai Pahang', lat: 3.8167, lng: 103.3333, radius: 600, type: 'sungai' as const, description: 'Sungai terpanjang di Semenanjung Malaysia.', spotterCount: 7, fishTypes: ['patin', 'kelah', 'toman', 'baung', 'lampam'], topSpecies: 'patin', roadAccess: 'car', safetyWarnings: ['strong_current'] },
  { name: 'Sungai Cicir (Kenyir)', lat: 5.0500, lng: 102.8500, radius: 500, type: 'sungai' as const, description: 'Anak sungai Kenyir. Toman dan sebarau.', spotterCount: 5, fishTypes: ['toman', 'sebarau', 'baung'], topSpecies: 'toman', roadAccess: 'boat', safetyWarnings: [] },
  { name: 'Sungai Klang', lat: 3.0500, lng: 101.7000, radius: 500, type: 'sungai' as const, description: 'Sungai di Lembah Klang.', spotterCount: 2, fishTypes: ['keli', 'sepat', 'tilapia'], topSpecies: 'keli', roadAccess: 'car', safetyWarnings: [] },
  // Jetties & Sea
  { name: 'Jetty Port Dickson', lat: 2.5167, lng: 101.8000, radius: 600, type: 'jetty' as const, description: 'Jetty pancing laut popular. Siakap, gelama, bawal.', spotterCount: 9, fishTypes: ['siakap', 'gelama', 'bawal', 'cencaru'], topSpecies: 'siakap', roadAccess: 'car', safetyWarnings: ['slippery_rocks'] },
  { name: 'Jetty Pengkalan Gawi', lat: 5.0833, lng: 102.9167, radius: 500, type: 'jetty' as const, description: 'Jetty utama Tasik Kenyir. Masuk 7am-6:30pm.', spotterCount: 6, fishTypes: ['toman', 'sebarau', 'baung', 'lampam'], topSpecies: 'sebarau', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Jetty Tanjung Leman', lat: 2.0500, lng: 103.7333, radius: 500, type: 'jetty' as const, description: 'Jetty di Johor. Siakap, kerapu.', spotterCount: 5, fishTypes: ['siakap', 'kerapu', 'gelama'], topSpecies: 'siakap', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Jetty Kuala Rompin', lat: 2.8167, lng: 103.5167, radius: 600, type: 'jetty' as const, description: 'Jetty laut Pahang. Tenggiri, siakap.', spotterCount: 4, fishTypes: ['tenggiri', 'siakap', 'kerapu', 'cencaru'], topSpecies: 'tenggiri', roadAccess: 'car', safetyWarnings: ['strong_current'] },
  // Ponds & Mines
  { name: 'Kolam Semenyih', lat: 2.9500, lng: 101.8500, radius: 400, type: 'kolam' as const, description: 'Kolam pancing popular di Selangor.', spotterCount: 5, fishTypes: ['tilapia', 'patin', 'keli', 'lampam'], topSpecies: 'tilapia', roadAccess: 'car', safetyWarnings: [] },
  { name: 'Lombong Batu Arang', lat: 3.3167, lng: 101.4833, radius: 500, type: 'lombong' as const, description: 'Lombong bekas dengan ikan air tawar.', spotterCount: 3, fishTypes: ['tilapia', 'keli', 'sepat'], topSpecies: 'tilapia', roadAccess: '4x4', safetyWarnings: ['slippery_rocks'] },
  { name: 'Kolam Pancing Dengkil', lat: 2.8833, lng: 101.7000, radius: 350, type: 'kolam' as const, description: 'Kolam komersial berhampiran KLIA.', spotterCount: 4, fishTypes: ['patin', 'tilapia', 'keli'], topSpecies: 'patin', roadAccess: 'car', safetyWarnings: [] },
];

async function main() {
  await prisma.spotChat.deleteMany({});
  await prisma.presence.deleteMany({});
  await prisma.spotReport.deleteMany({});
  await prisma.spot.deleteMany({});

  for (const s of SPOTS) {
    await prisma.spot.create({
      data: {
        name: s.name,
        lat: s.lat,
        lng: s.lng,
        radius: s.radius,
        type: s.type,
        description: s.description,
        fishTypes: JSON.stringify(s.fishTypes),
        topSpecies: s.topSpecies,
        roadAccess: s.roadAccess,
        safetyWarnings: s.safetyWarnings.length ? JSON.stringify(s.safetyWarnings) : null,
        spotterCount: s.spotterCount,
        verificationStatus: s.spotterCount >= 3 ? 'verified' : 'unverified',
      },
    });
  }

  const competitions = [
    { name: 'Pesta Ikan Sungai Pahang 2025', lat: 3.8167, lng: 103.3333, location: 'Sungai Pahang', date: new Date('2025-04-15'), description: 'Pertandingan pancing tahunan', organizer: 'Persatuan Pancing Pahang', prize: 'RM 10,000' },
    { name: 'Open Sea Fishing Competition', lat: 2.5167, lng: 101.8, location: 'Port Dickson', date: new Date('2025-05-20'), description: 'Pertandingan pancing laut', organizer: 'PD Fishing Club', prize: 'RM 15,000' },
    { name: 'Tasik Kenyir Fishing Challenge', lat: 5.0167, lng: 102.8833, location: 'Tasik Kenyir', date: new Date('2025-06-10'), description: 'Cabaran toman & sebarau', organizer: 'Terengganu Tourism', prize: 'RM 20,000' },
  ];

  await prisma.competition.deleteMany({});
  for (const comp of competitions) {
    await prisma.competition.create({ data: comp });
  }

  console.log(`Seeded ${SPOTS.length} real Malaysian fishing spots`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
