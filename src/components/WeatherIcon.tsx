import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from 'lucide-react';
import { getWeatherMeta } from '../services/weather';

interface WeatherIconProps {
  code: number | null | undefined;
  isNight?: boolean;
  className?: string;
}

export default function WeatherIcon({
  code,
  isNight = false,
  className = 'w-4 h-4 shrink-0',
}: WeatherIconProps) {
  if (typeof code !== 'number' || !Number.isFinite(code) || code < 0) {
    return null;
  }

  const meta = getWeatherMeta(code, isNight);
  const combinedClass = `${className} ${meta.accentClass}`;

  switch (meta.kind) {
    case 'clear':
      return isNight ? (
        <Moon strokeWidth={1.75} className={combinedClass} />
      ) : (
        <Sun strokeWidth={1.75} className={combinedClass} />
      );
    case 'partly-cloudy':
      return isNight ? (
        <CloudMoon strokeWidth={1.75} className={combinedClass} />
      ) : (
        <CloudSun strokeWidth={1.75} className={combinedClass} />
      );
    case 'cloudy':
      return <Cloud strokeWidth={1.75} className={combinedClass} />;
    case 'fog':
      return <CloudFog strokeWidth={1.75} className={combinedClass} />;
    case 'drizzle':
      return <CloudDrizzle strokeWidth={1.75} className={combinedClass} />;
    case 'rain':
      return <CloudRain strokeWidth={1.75} className={combinedClass} />;
    case 'snow':
      return <CloudSnow strokeWidth={1.75} className={combinedClass} />;
    case 'storm':
      return <CloudLightning strokeWidth={1.75} className={combinedClass} />;
    default:
      return <Cloud strokeWidth={1.75} className={combinedClass} />;
  }
}
