const API_URL = import.meta.env.VITE_API_URL || '/api';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export const api = {
  spots: {
    list: () => fetchApi<Spot[]>('/spots'),
    get: (id: string) => fetchApi<Spot>('/spots/' + id),
    create: (data: AddSpotInput) =>
      fetchApi<Spot>('/spots', { method: 'POST', body: JSON.stringify(data) }),
  },
  competitions: {
    list: () => fetchApi<Competition[]>('/competitions'),
  },
  presence: {
    add: (spotId: string) =>
      fetchApi<{ count: number }>('/presence', {
        method: 'POST',
        body: JSON.stringify({ spotId }),
      }),
    get: (spotId: string) => fetchApi<{ count: number }>('/presence/' + spotId),
  },
  weather: {
    get: (lat: number, lng: number) =>
      fetchApi<WeatherData>(`/weather?lat=${lat}&lng=${lng}`),
    getBounds: (sw: { lat: number; lng: number }, ne: { lat: number; lng: number }) =>
      fetchApi<WeatherBoundsResponse>(`/weather/bounds?sw=${sw.lat},${sw.lng}&ne=${ne.lat},${ne.lng}`),
  },
  dashboard: {
    stats: () => fetchApi<DashboardStats>('/dashboard/stats'),
    hotSpots: () => fetchApi<SpotWithScore[]>('/dashboard/hot-spots'),
    fishOverview: () => fetchApi<FishOverviewItem[]>('/dashboard/fish-overview'),
  },
  chat: {
    list: (spotId: string) => fetchApi<ChatMessage[]>(`/chat/${spotId}`),
    send: (spotId: string, message: string, author?: string) =>
      fetchApi<ChatMessage>(`/chat/${spotId}`, {
        method: 'POST',
        body: JSON.stringify({ message, author }),
      }),
  },
  scrape: {
    refresh: () => fetchApi<{ ok: boolean; message: string }>('/scrape/refresh', { method: 'POST' }),
    waterBodies: () => fetchApi<{ ok: boolean; message: string; created: number }>('/scrape/water-bodies', { method: 'POST' }),
  },
};

export interface ChatMessage {
  id: string;
  spotId: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface DashboardStats {
  totalSpots: number;
  verifiedSpots: number;
  competitions: number;
  activeAnglers: number;
}

export interface SpotWithScore extends Spot {
  pancingScore: number;
}

export interface FishOverviewItem {
  fish: string;
  count: number;
}

export type SpotType = 'sungai' | 'laut' | 'kolam' | 'lombong' | 'jetty';

export interface Spot {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius?: number;
  regionBoundary?: [number, number][] | null; // lubuk polygon [[lat,lng],...]
  type: SpotType;
  description: string | null;
  fishTypes: string[] | null;
  topSpecies?: string | null;
  spotterCount: number;
  verificationStatus: string;
  safetyWarnings?: string[] | null; // strong_current, crocodile, private, slippery_rocks
  roadAccess?: string | null; // car, 4x4, walk, boat
  viewCount?: number;
  createdAt: string;
}

export interface AddSpotInput {
  name: string;
  lat: number;
  lng: number;
  radius?: number;
  regionBoundary?: [number, number][];
  type: SpotType;
  description?: string;
  fishTypes?: string[];
  topSpecies?: string;
  safetyWarnings?: string[];
  roadAccess?: string;
}

export interface Competition {
  id: string;
  name: string;
  lat: number | null;
  lng: number | null;
  location: string | null;
  date: string;
  description: string | null;
  organizer: string | null;
  prize: string | null;
  createdAt: string;
}

export interface WeatherData {
  temp: number;
  humidity?: number;
  rainProbability: number;
  windSpeed: number;
  windDirection?: number;
}

export interface WeatherBoundsResponse {
  center: WeatherData | null;
  grid: (WeatherData & { lat?: number; lng?: number })[];
  avgRainProbability: number;
  avgTemp: number;
}
