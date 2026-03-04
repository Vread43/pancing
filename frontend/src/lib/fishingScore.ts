import type { WeatherData } from './api';

// Smart Fishing Conditions Score 0-100
// Based on: weather, rain, wind, time of day, community presence, tide (laut)
export function calcFishingScore(
  weather: WeatherData,
  presenceCount: number,
  _spotType: string
): number {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const timeDecimal = h + m / 60;

  // Time score: peak at subuh (6-8) and maghrib (17:30-19:30)
  let timeScore = 50;
  if ((timeDecimal >= 5.5 && timeDecimal <= 9) || (timeDecimal >= 17 && timeDecimal <= 19.5)) {
    timeScore = 90;
  } else if ((timeDecimal >= 4 && timeDecimal <= 10) || (timeDecimal >= 16 && timeDecimal <= 21)) {
    timeScore = 70;
  }

  // Weather: rain bad, wind moderate ideal
  const rainScore = Math.max(0, 100 - (weather.rainProbability || 0));
  const windScore = weather.windSpeed < 5 ? 80 : weather.windSpeed <= 15 ? 100 : Math.max(0, 100 - (weather.windSpeed - 15) * 4);
  const weatherScore = (rainScore + windScore) / 2;

  // Presence: more anglers = slightly better (community intel)
  const presenceScore = Math.min(100, 60 + presenceCount * 8);

  // Weights
  const score = timeScore * 0.35 + weatherScore * 0.45 + presenceScore * 0.2;
  return Math.round(Math.min(100, Math.max(0, score)));
}

export function getFishingScoreLabel(score: number): 'good' | 'moderate' | 'poor' {
  if (score >= 70) return 'good';
  if (score >= 45) return 'moderate';
  return 'poor';
}

// Best time windows for Malaysia (approx)
export function getBestTimeWindows(): { start: string; end: string }[] {
  return [
    { start: '6:00', end: '8:30' },
    { start: '17:30', end: '19:30' },
  ];
}
