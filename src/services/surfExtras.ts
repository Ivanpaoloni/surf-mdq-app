export { calculateWaveEnergyKj, type WaveEnergyInfo } from './surfRating';
export { getWeatherLabel } from './weather';

export type SwellDirectionQuality = 'good' | 'fair' | 'poor';

export function getWetsuitRecommendation(waterTemp: number | null | undefined): string | null {
  if (typeof waterTemp !== 'number' || !Number.isFinite(waterTemp)) {
    return null;
  }
  if (waterTemp >= 21) return 'Lycra / Shorty';
  if (waterTemp >= 17) return '3/2 mm';
  if (waterTemp >= 13) return '4/3 mm';
  return '4/3 mm + botitas';
}

export function getSwellDirectionQuality(
  swellDeg: number,
  idealSwellDeg: number
): SwellDirectionQuality {
  if (!Number.isFinite(swellDeg) || !Number.isFinite(idealSwellDeg)) {
    return 'fair';
  }
  const diff = Math.abs(((swellDeg - idealSwellDeg + 540) % 360) - 180);
  if (diff <= 35) return 'good';
  if (diff <= 75) return 'fair';
  return 'poor';
}
