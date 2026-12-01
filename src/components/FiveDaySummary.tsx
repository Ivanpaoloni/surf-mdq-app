import { useState } from 'react';
import { Star } from 'lucide-react';
import type { ForecastData, TidePeak } from '../services/openMeteo';
import type { DailySummary, SpotConfig } from '../services/surfRating';
import { buildDayTextSummary } from '../services/surfSummary';
import { formatWindQualityLabel, getWindDotColor } from '../utils/surfFormat';
import { getWeatherLabel, isStormWeatherCode } from '../services/weather';
import WeatherIcon from './WeatherIcon';
import DailySummaryCard from './DailySummaryCard';

interface FiveDaySummaryProps {
  spot: SpotConfig;
  summaries: DailySummary[];
  forecast: ForecastData[];
  dailyTidePeaks: Record<string, TidePeak[]>;
  todayKey: string;
  currentHourTime: string | null;
  nowMs: number;
  onScrollToDay: (dayKey: string) => void;
}

export default function FiveDaySummary({
  spot,
  summaries,
  forecast,
  dailyTidePeaks,
  todayKey,
  currentHourTime,
  nowMs,
  onScrollToDay,
}: FiveDaySummaryProps) {
  const [selection, setSelection] = useState<{
    spotId: string;
    dayKey: string;
  } | null>(null);

  if (summaries.length === 0) return null;

  const selectedDayKey =
    selection &&
    selection.spotId === spot.id &&
    summaries.some((s) => s.dayKey === selection.dayKey)
      ? selection.dayKey
      : summaries[0].dayKey;

  const selectedDayHours = forecast.filter(
    (item) => item.time.slice(0, 10) === selectedDayKey
  );

  const dayTextSummary = buildDayTextSummary(selectedDayHours, spot, selectedDayKey, {
    dayPeaks: dailyTidePeaks[selectedDayKey] ?? [],
    isToday: selectedDayKey === todayKey,
    currentHourTime,
    nowMs,
  });

  return (
    <section aria-label="Panorama de 5 días" className="space-y-2.5">
      <div className="px-1 h-7 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-700">Próximos 5 días</h2>
      </div>

      <div className="space-y-3">
        {/* Carrusel horizontal en mobile (< md) y grilla de 5 columnas cómodas en md+ */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 no-scrollbar md:grid md:grid-cols-5 md:gap-3 md:overflow-visible md:pb-0">
          {summaries.map((day) => {
            const isSelected = selectedDayKey === day.dayKey;
            const isBest = day.isBestDay;
            const isStorm = isStormWeatherCode(day.weatherCode);
            const weatherTitle = day.weatherCode !== null ? getWeatherLabel(day.weatherCode) : '';

            let cardStyle =
              'bg-white border-slate-200 text-slate-900 hover:bg-slate-50/80';
            if (isSelected && isBest) {
              cardStyle =
                'border-amber-400 bg-amber-50/85 ring-2 ring-amber-400/80 shadow-xs';
            } else if (isSelected) {
              cardStyle =
                'border-slate-800 bg-slate-50 ring-2 ring-slate-800/80 shadow-xs';
            } else if (isBest) {
              cardStyle =
                'border-amber-300 bg-amber-50/45 hover:bg-amber-50/75 text-slate-900';
            }

            return (
              <button
                key={day.dayKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelection({ spotId: spot.id, dayKey: day.dayKey })}
                aria-label={`${day.shortLabel} ${day.dayNumber}: olas ${day.swellHeight.toFixed(1)}m, ${day.maxStars} estrellas, viento ${formatWindQualityLabel(day.windQuality)}${weatherTitle ? `, ${weatherTitle}` : ''}${day.maxTemp !== null ? `, máxima ${day.maxTemp}°` : ''}${isBest ? ', mejor día' : ''}`}
                className={`min-w-24 shrink-0 snap-start md:min-w-0 md:shrink md:w-full rounded-xl border p-3 active:scale-[0.98] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 ${cardStyle}`}
              >
                {/* Layout Mobile (< md): vertical cómodo y legible al sol */}
                <div className="flex flex-col items-center gap-1.5 text-center md:hidden">
                  <div className="flex items-baseline gap-1 leading-none">
                    <span
                      className={`text-xs font-semibold ${
                        isSelected
                          ? 'text-slate-950'
                          : isBest
                            ? 'text-amber-900'
                            : 'text-slate-600'
                      }`}
                    >
                      {day.shortLabel}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {day.dayNumber}
                    </span>
                  </div>

                  <div className="text-base font-bold text-slate-900 tabular-nums leading-none py-0.5">
                    {day.swellHeight.toFixed(1)}m
                  </div>

                  <div className="flex items-center gap-1.5 leading-none">
                    <div className="flex items-center gap-0.5 tabular-nums">
                      <Star
                        size={13}
                        strokeWidth={1.75}
                        fill={day.maxStars > 0 ? 'currentColor' : 'none'}
                        className={day.maxStars > 0 ? 'text-amber-500' : 'text-slate-300'}
                      />
                      <span
                        className={`text-xs font-semibold leading-none ${
                          day.maxStars > 0 ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {day.maxStars}
                      </span>
                    </div>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${getWindDotColor(day.windQuality)}`}
                      title={`Viento ${formatWindQualityLabel(day.windQuality)}`}
                    />
                  </div>

                  {(day.weatherCode !== null || day.maxTemp !== null) && (
                    <div
                      title={weatherTitle || undefined}
                      className={`flex items-center justify-center gap-1 leading-none pt-1 mt-0.5 border-t border-slate-100 w-full tabular-nums ${
                        isStorm
                          ? 'px-1.5 py-0.5 rounded-md bg-amber-100/80 border-transparent text-amber-900'
                          : 'text-slate-700'
                      }`}
                    >
                      <WeatherIcon
                        code={day.weatherCode}
                        isNight={false}
                        className="w-4.5 h-4.5 shrink-0"
                      />
                      {day.maxTemp !== null && (
                        <span
                          className={`text-xs font-semibold leading-none ${
                            isStorm ? 'text-amber-900' : 'text-slate-700'
                          }`}
                        >
                          {day.maxTemp}°
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Layout Desktop (md+): aprovechamiento horizontal en 2 filas equilibradas */}
                <div className="hidden md:flex md:flex-col md:justify-between md:gap-2.5 text-left">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-baseline gap-1 leading-none">
                      <span
                        className={`text-xs font-semibold ${
                          isSelected
                            ? 'text-slate-950'
                            : isBest
                              ? 'text-amber-900'
                              : 'text-slate-600'
                        }`}
                      >
                        {day.shortLabel}
                      </span>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {day.dayNumber}
                      </span>
                    </div>

                    {(day.weatherCode !== null || day.maxTemp !== null) && (
                      <div
                        title={weatherTitle || undefined}
                        className={`inline-flex items-center gap-1 leading-none tabular-nums shrink-0 ${
                          isStorm
                            ? 'px-1.5 py-0.5 rounded-md bg-amber-100/80 text-amber-900'
                            : 'text-slate-700'
                        }`}
                      >
                        <WeatherIcon
                          code={day.weatherCode}
                          isNight={false}
                          className="w-4.5 h-4.5 lg:w-5 lg:h-5 shrink-0"
                        />
                        {day.maxTemp !== null && (
                          <span
                            className={`text-xs lg:text-sm font-semibold leading-none ${
                              isStorm ? 'text-amber-900' : 'text-slate-700'
                            }`}
                          >
                            {day.maxTemp}°
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-end justify-between gap-1.5">
                    <span className="text-lg font-bold text-slate-900 tabular-nums leading-none">
                      {day.swellHeight.toFixed(1)}m
                    </span>

                    <div className="flex items-center gap-1.5 leading-none">
                      <div className="flex items-center gap-0.5 tabular-nums">
                        <Star
                          size={14}
                          strokeWidth={1.75}
                          fill={day.maxStars > 0 ? 'currentColor' : 'none'}
                          className={day.maxStars > 0 ? 'text-amber-500' : 'text-slate-300'}
                        />
                        <span
                          className={`text-sm font-semibold leading-none ${
                            day.maxStars > 0 ? 'text-slate-800' : 'text-slate-400'
                          }`}
                        >
                          {day.maxStars}
                        </span>
                      </div>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${getWindDotColor(day.windQuality)}`}
                        title={`Viento ${formatWindQualityLabel(day.windQuality)}`}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <DailySummaryCard
          spotId={spot.id}
          summary={dayTextSummary}
          onScrollToDay={onScrollToDay}
        />
      </div>
    </section>
  );
}
