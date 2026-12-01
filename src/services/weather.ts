import type { ForecastData } from './openMeteo';

export type WeatherKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'unknown';

export interface WeatherMeta {
  kind: WeatherKind;
  label: string;
  isStorm: boolean;
  isRain: boolean;
  accentClass: string;
}

export function isStormWeatherCode(code: number | null | undefined): boolean {
  return typeof code === 'number' && Number.isFinite(code) && code >= 95 && code <= 99;
}

export function isRainWeatherCode(code: number | null | undefined): boolean {
  return (
    typeof code === 'number' &&
    Number.isFinite(code) &&
    ((code >= 51 && code <= 67) || (code >= 80 && code <= 82))
  );
}

export function getWeatherMeta(
  code: number | null | undefined,
  isNight = false
): WeatherMeta {
  if (typeof code !== 'number' || !Number.isFinite(code) || code < 0) {
    return {
      kind: 'unknown',
      label: '',
      isStorm: false,
      isRain: false,
      accentClass: 'text-zinc-400',
    };
  }

  if (code === 0) {
    return {
      kind: 'clear',
      label: 'Despejado',
      isStorm: false,
      isRain: false,
      accentClass: isNight ? 'text-indigo-500' : 'text-amber-500',
    };
  }

  if (code === 1 || code === 2) {
    return {
      kind: 'partly-cloudy',
      label: 'Parcialmente nublado',
      isStorm: false,
      isRain: false,
      accentClass: isNight ? 'text-indigo-400' : 'text-amber-500',
    };
  }

  if (code === 3) {
    return {
      kind: 'cloudy',
      label: 'Nublado',
      isStorm: false,
      isRain: false,
      accentClass: 'text-zinc-500',
    };
  }

  if (code === 45 || code === 48) {
    return {
      kind: 'fog',
      label: 'Niebla',
      isStorm: false,
      isRain: false,
      accentClass: 'text-zinc-400',
    };
  }

  if (code >= 51 && code <= 57) {
    return {
      kind: 'drizzle',
      label: 'Llovizna',
      isStorm: false,
      isRain: true,
      accentClass: 'text-sky-500',
    };
  }

  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    const isShowers = code >= 80 && code <= 82;
    return {
      kind: 'rain',
      label: isShowers ? 'Chaparrones' : 'Lluvia',
      isStorm: false,
      isRain: true,
      accentClass: 'text-blue-500',
    };
  }

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      kind: 'snow',
      label: 'Nieve',
      isStorm: false,
      isRain: false,
      accentClass: 'text-sky-500',
    };
  }

  if (code >= 95 && code <= 99) {
    return {
      kind: 'storm',
      label: 'Tormenta',
      isStorm: true,
      isRain: true,
      accentClass: 'text-amber-600',
    };
  }

  return {
    kind: 'unknown',
    label: 'Variable',
    isStorm: false,
    isRain: false,
    accentClass: 'text-zinc-400',
  };
}

export function getWeatherLabel(code: number | null | undefined): string {
  return getWeatherMeta(code).label;
}

function getRainSeverityRank(code: number): number {
  if (code === 65 || code === 67 || code === 82) return 4; // Lluvia / chaparrones fuertes
  if (code === 63 || code === 66 || code === 81) return 3; // Lluvia / chaparrones moderados
  if (code === 61 || code === 80) return 2; // Lluvia / chaparrones débiles
  return 1; // Llovizna (51-57)
}

/**
 * Devuelve un código WMO representativo para un bloque de horas priorizando alertas relevantes para surfistas:
 * 1. Si aparece tormenta eléctrica (>= 95) en alguna hora -> devuelve el código de tormenta más severo.
 * 2. Si aparece lluvia/chaparrones (51-67 o 80-82) en >= 2 horas o >= 30% del bloque -> devuelve el código de lluvia más severo.
 * 3. Caso contrario -> devuelve la moda (código predominante) del bloque.
 * Devuelve -1 si no hay códigos válidos.
 */
export function getRepresentativeWeatherCode(
  hours: Pick<ForecastData, 'weatherCode'>[]
): number {
  const validCodes: number[] = [];
  for (const h of hours) {
    if (typeof h.weatherCode === 'number' && Number.isFinite(h.weatherCode) && h.weatherCode >= 0) {
      validCodes.push(h.weatherCode);
    }
  }

  if (validCodes.length === 0) return -1;

  // 1. Tormenta eléctrica
  const stormCodes = validCodes.filter(isStormWeatherCode);
  if (stormCodes.length > 0) {
    return Math.max(...stormCodes);
  }

  // 2. Lluvia / chaparrones (>= 2 horas o >= 30% del bloque)
  const rainCodes = validCodes.filter(isRainWeatherCode);
  if (rainCodes.length >= 2 || rainCodes.length / validCodes.length >= 0.3) {
    return rainCodes.reduce((worst, code) => {
      const rankCode = getRainSeverityRank(code);
      const rankWorst = getRainSeverityRank(worst);
      if (rankCode !== rankWorst) return rankCode > rankWorst ? code : worst;
      return code > worst ? code : worst;
    }, rainCodes[0]);
  }

  // 3. Moda (código predominante)
  const counts = new Map<number, number>();
  for (const code of validCodes) {
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  let bestCode = validCodes[0];
  let bestCount = -1;
  for (const [code, count] of counts.entries()) {
    if (count > bestCount || (count === bestCount && code > bestCode)) {
      bestCode = code;
      bestCount = count;
    }
  }

  return bestCode;
}
