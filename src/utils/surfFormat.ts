import type { SwellDirectionQuality } from '../services/surfExtras';
import type { WindQuality } from '../services/surfRating';

export function degToCompass(deg: number): string {
  const dirs = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO',
  ];
  const normalized = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalized / 22.5) % 16];
}

export function formatDayLabel(date: Date): string {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Hoy';
  if (date.toDateString() === tomorrow.toDateString()) return 'Mañana';

  const label = date.toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatHourHHMM(isoTime: string): string {
  const timeObj = new Date(isoTime);
  if (Number.isNaN(timeObj.getTime())) return isoTime.slice(11, 16);
  return timeObj.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function parseClockToHours(hhmm: string | null | undefined, fallback: number): number {
  if (!hhmm || !hhmm.includes(':')) return fallback;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallback;
  return Math.max(0, Math.min(24, h + m / 60));
}

export function formatLastUpdated(timestamp: number, nowMs?: number): string {
  const dt = new Date(timestamp);
  if (Number.isNaN(dt.getTime())) return '';

  const hhmm = dt.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const ref = nowMs !== undefined ? new Date(nowMs) : new Date();
  const yesterday = new Date(ref);
  yesterday.setDate(ref.getDate() - 1);

  if (dt.toDateString() === ref.toDateString()) return hhmm;
  if (dt.toDateString() === yesterday.toDateString()) return `ayer ${hhmm}`;

  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm} ${hhmm}`;
}

export function getSwellQualityColor(quality: SwellDirectionQuality): string {
  if (quality === 'good') return 'text-emerald-600';
  if (quality === 'fair') return 'text-amber-500';
  return 'text-rose-500';
}

export function getEnergySegmentColor(level: 1 | 2 | 3 | 4): string {
  if (level === 1) return 'bg-zinc-400';
  if (level === 2) return 'bg-sky-600';
  if (level === 3) return 'bg-emerald-600';
  return 'bg-amber-500';
}

export function getStarsLabel(
  stars: number,
  options?: { effectiveHeight?: number; effectiveEnergyKj?: number }
): string {
  if (stars === 0) {
    if (options) {
      const h = options.effectiveHeight;
      const e = options.effectiveEnergyKj;
      const isTooSmall =
        (typeof h === 'number' && Number.isFinite(h) && h < 0.35) ||
        (typeof e === 'number' && Number.isFinite(e) && e < 25);
      return isTooSmall ? 'Planchado' : 'Malo';
    }
    return 'Planchado';
  }
  if (stars === 1) return 'Flojo';
  if (stars === 2) return 'Surfeable';
  if (stars === 3) return 'Bueno';
  if (stars === 4) return 'Muy bueno';
  return 'Clásico';
}

export function formatWindQualityLabel(quality: WindQuality | string): string {
  if (quality === 'calm') return 'Calmo';
  if (quality === 'offshore') return 'Terral';
  if (quality === 'cross') return 'Cruzado';
  return 'Maral';
}

export function getWindTextColor(quality: string): string {
  if (quality === 'calm' || quality === 'offshore') return 'text-emerald-700';
  if (quality === 'cross') return 'text-amber-700';
  return 'text-rose-700';
}

export function getWindDotColor(quality: string): string {
  if (quality === 'calm' || quality === 'offshore') return 'bg-emerald-600';
  if (quality === 'cross') return 'bg-amber-500';
  return 'bg-rose-600';
}

export interface ShareReportParams {
  spotName: string;
  timeLabel: string;
  swell1Height: number;
  swell1Period: number;
  swell1Direction: number;
  windSpeed: number;
  windDirection: number;
  windQuality: WindQuality;
  tideHeight: number | null;
  tideTrend: 'rising' | 'falling' | null;
  stars: number;
  starsLabel?: string;
  url: string;
}

export function buildShareReportText(params: ShareReportParams): string {
  const windLabel = formatWindQualityLabel(params.windQuality);

  const tideParts: string[] = [];
  if (params.tideHeight !== null && Number.isFinite(params.tideHeight)) {
    tideParts.push(`${params.tideHeight.toFixed(1)} m`);
  }
  if (params.tideTrend === 'rising') tideParts.push('Subiendo');
  else if (params.tideTrend === 'falling') tideParts.push('Bajando');

  const tideLine = tideParts.length > 0 ? tideParts.join(' · ') : 'Sin datos';

  return [
    `SurfMDQ · ${params.spotName} (${params.timeLabel})`,
    `Olas: ${params.swell1Height.toFixed(1)} m · ${Math.round(params.swell1Period)}s ${degToCompass(params.swell1Direction)}`,
    `Viento: ${Math.round(params.windSpeed)} km/h ${degToCompass(params.windDirection)} · ${windLabel}`,
    `Marea: ${tideLine}`,
    `Valoración: ${params.stars}/5 · ${params.starsLabel ?? getStarsLabel(params.stars)}`,
    params.url,
  ].join('\n');
}
