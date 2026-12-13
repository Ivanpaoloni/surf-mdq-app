import { useState } from 'react';
import type { SpotConfig } from '../services/surfRating';
import { getWindQualityForSpot } from '../services/surfRating';
import { degToCompass, formatWindQualityLabel } from '../utils/surfFormat';
import { Waves, Wind } from 'lucide-react';

interface Swell {
  height: number;
  period: number;
  direction: number;
}

interface SpotAerialCardProps {
  spot: SpotConfig;
  swell1: Swell;
  swell2?: Swell | null;
  wind: { speed: number; gusts?: number; direction: number };
  className?: string;
}

const windColors = {
  calm: '#34d399',
  offshore: '#34d399',
  cross: '#fbbf24',
  onshore: '#f87171',
} as const;

export default function SpotAerialCard({
  spot,
  swell1,
  swell2,
  wind,
  className = '',
}: SpotAerialCardProps) {
  const [failedImageSpotId, setFailedImageSpotId] = useState<string | null>(null);
  const imageFailed = failedImageSpotId === spot.id;
  const windQuality = getWindQualityForSpot(wind.speed, wind.direction, spot);
  const windColor = windColors[windQuality];
  const cardinalSwell = degToCompass(swell1.direction);
  const cardinalWind = degToCompass(wind.direction);
  const windText =
    typeof wind.gusts === 'number' && wind.gusts > wind.speed
      ? `${Math.round(wind.speed)}–${Math.round(wind.gusts)} km/h`
      : `${Math.round(wind.speed)} km/h`;

  return (
    <figure className={`relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 ${className}`}>
      {imageFailed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-[#05132c] to-[#0b2545]"
        />
      )}
      <img
        src={`/spot-aerials/${spot.id}.jpg`}
        alt={`Vista aérea de ${spot.name}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedImageSpotId(spot.id)}
        className={`absolute inset-0 h-full w-full object-cover ${imageFailed ? 'hidden' : ''}`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(at 50% 46%, rgba(5, 19, 44, 0.05) 35%, rgba(5, 19, 44, 0.65) 100%), rgba(5, 19, 44, 0.22)',
        }}
      />

      <svg
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g
          transform={`translate(160 80) rotate(${swell1.direction})`}
          style={{ paintOrder: 'stroke' }}
        >
          <path
            d="M-6,-18 L0,-11 L6,-18"
            fill="none"
            stroke="#05132c"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-6,-18 L0,-11 L6,-18"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-8,-24 Q-4,-27 0,-24 T8,-24"
            fill="none"
            stroke="#05132c"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-8,-24 Q-4,-27 0,-24 T8,-24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-6.5,-31 Q-3.2,-34 0,-31 T6.5,-31"
            fill="none"
            stroke="#05132c"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-6.5,-31 Q-3.2,-34 0,-31 T6.5,-31"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {swell2 && swell2.height >= 0.2 && (
          <g
            transform={`translate(160 80) rotate(${swell2.direction})`}
            opacity={0.88}
            style={{ paintOrder: 'stroke' }}
          >
            <g transform="translate(14 0)">
              <path
                d="M-4.5,-27 L0,-21.5 L4.5,-27"
                fill="none"
                stroke="#05132c"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M-4.5,-27 L0,-21.5 L4.5,-27"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M-6,-33 Q-3,-35.5 0,-33 T6,-33"
                fill="none"
                stroke="#05132c"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M-6,-33 Q-3,-35.5 0,-33 T6,-33"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </g>
        )}

        <g
          transform={`translate(160 80) rotate(${wind.direction})`}
          style={{ paintOrder: 'stroke' }}
        >
          <path
            d="M-5.5,-52 L0,-45.5 L5.5,-52"
            fill="none"
            stroke="#05132c"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-5.5,-52 L0,-45.5 L5.5,-52"
            fill="none"
            stroke={windColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0,-54 L0,-68 M-4.5,-57 L-4.5,-65 Q-4.5,-68 -7,-68 M4.5,-57 L4.5,-64 Q4.5,-67 7,-67"
            fill="none"
            stroke="#05132c"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M0,-54 L0,-68 M-4.5,-57 L-4.5,-65 Q-4.5,-68 -7,-68 M4.5,-57 L4.5,-64 Q4.5,-67 7,-67"
            fill="none"
            stroke={windColor}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>

        <circle
            cx="160"
            cy="80"
            r="8"
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.45}
            strokeWidth="1.2"
        />
        <circle cx="160" cy="80" r="3.8" fill="#ffffff" stroke="#05132c" strokeWidth="1.5" />
      </svg>

      <div className="absolute left-2.5 top-2 rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-medium text-white/90">
        Vista aérea
      </div>

      <div
        aria-hidden="true"
        className="absolute right-2.5 top-2 flex flex-col items-center text-[11px] font-bold leading-none text-white"
        style={{ textShadow: '-1px -1px 2px #05132c, 1px 1px 2px #05132c' }}
      >
        <span className="mb-0.5 h-0 w-0 border-x-4 border-b-[6px] border-x-transparent border-b-white" />
        <span className="font-mono">N</span>
      </div>

      <figcaption className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-md bg-[rgba(5,19,44,0.84)] px-2 py-1.5 font-mono text-[11px] text-white">
          <div className="flex min-w-0 items-center gap-1.5">
            <Waves size={12} strokeWidth={2} className="shrink-0 text-[#38bdf8]" />
            <span className="shrink-0 font-semibold text-[#38bdf8]">Swell 1</span>
            <span className="truncate">
              {cardinalSwell} · {swell1.height.toFixed(1)}m · {Math.round(swell1.period)}s
            </span>
          </div>
          {swell2 && swell2.height >= 0.2 && (
            <div className="flex min-w-0 items-center gap-1 text-[10px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a78bfa]" />
              <span className="truncate">
                Swell 2 · {degToCompass(swell2.direction)} · {swell2.height.toFixed(1)}m · {Math.round(swell2.period)}s
              </span>
            </div>
          )}
        </div>
        <div
          aria-label={`Viento ${formatWindQualityLabel(windQuality)} · ${cardinalWind} · ${windText}`}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[rgba(5,19,44,0.84)] px-2 py-1 font-mono text-[10.5px] text-white"
        >
          <Wind size={13} strokeWidth={1.8} style={{ color: windColor }} />
          <span>{cardinalWind} · {windText}</span>
        </div>
      </figcaption>
    </figure>
  );
}
