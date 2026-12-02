import { useState } from 'react';
import type { DayPeriodId, DayTextSummary } from '../services/surfSummary';
import WeatherIcon from './WeatherIcon';
import { ArrowDown, Star } from 'lucide-react';

interface DailySummaryCardProps {
  spotId: string;
  summary: DayTextSummary;
  onScrollToDay: (dayKey: string) => void;
}

const PERIOD_ORDER: readonly DayPeriodId[] = ['morning', 'midday', 'afternoon'];

export default function DailySummaryCard({
  spotId,
  summary,
  onScrollToDay,
}: DailySummaryCardProps) {
  const [selection, setSelection] = useState<{
    scopeKey: string;
    period: DayPeriodId;
  } | null>(null);

  const scopeKey = `${spotId}:${summary.dateKey}`;
  const activePeriodId: DayPeriodId =
    selection &&
    selection.scopeKey === scopeKey &&
    summary.periods[selection.period].hasData
      ? selection.period
      : summary.defaultPeriod;

  const activePeriod = summary.periods[activePeriodId];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3">
      {/* Encabezado: fecha completa + acceso directo a las horas */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{summary.fullDateLabel}</h3>
        <button
          type="button"
          onClick={() => onScrollToDay(summary.dateKey)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 transition-colors cursor-pointer rounded-md px-1.5 py-0.5 -mr-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
        >
          Ver horas
          <ArrowDown size={13} strokeWidth={2} />
        </button>
      </div>

      {/* Selector de 3 franjas diurnas con área táctil cómoda en mobile */}
      <div
        role="tablist"
        aria-label="Franjas del día"
        className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl"
      >
        {PERIOD_ORDER.map((id) => {
          const period = summary.periods[id];
          const isSelected = activePeriodId === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              disabled={!period.hasData}
              onClick={() => setSelection({ scopeKey, period: id })}
              className={`inline-flex items-center justify-center gap-1 min-h-10 sm:min-h-0 px-2 py-1.5 rounded-lg text-xs transition-colors tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 ${
                !period.hasData
                  ? 'text-slate-400 opacity-50 cursor-not-allowed'
                  : isSelected
                    ? 'bg-white text-slate-950 font-semibold shadow-xs cursor-pointer'
                    : 'text-slate-600 hover:text-slate-950 font-medium cursor-pointer'
              }`}
            >
              <span className="truncate">
                {period.label}
                <span className="hidden sm:inline text-[11px] font-normal text-slate-500">
                  {' '}
                  · {period.rangeLabel}
                </span>
              </span>
              {period.hasBestWindow && (
                <Star
                  size={11}
                  strokeWidth={2}
                  fill="currentColor"
                  aria-label="Contiene la mejor ventana"
                  className="text-amber-500 shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Cuerpo del resumen */}
      <p className="text-sm md:text-[15px] leading-relaxed text-slate-800">{activePeriod.text}</p>

      {/* Metadatos de clima y marea */}
      {(activePeriod.weatherCode !== null ||
        activePeriod.tempLabel !== null ||
        activePeriod.tideNote !== null) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 tabular-nums">
          {(activePeriod.weatherCode !== null || activePeriod.tempLabel !== null) && (
            <div className="inline-flex items-center gap-1.5">
              <WeatherIcon
                code={activePeriod.weatherCode}
                isNight={false}
                className="w-4.5 h-4.5 shrink-0"
              />
              {activePeriod.tempLabel && (
                <span className="font-semibold text-slate-900">{activePeriod.tempLabel}</span>
              )}
              {activePeriod.tempLabel && activePeriod.weatherLabel && (
                <span aria-hidden="true" className="text-slate-400">·</span>
              )}
              {activePeriod.weatherLabel && (
                <span>{activePeriod.weatherLabel}</span>
              )}
            </div>
          )}

          {activePeriod.tideNote && (
            <>
              {(activePeriod.weatherCode !== null || activePeriod.tempLabel !== null) && (
                <span aria-hidden="true" className="text-slate-400">·</span>
              )}
              <span>{activePeriod.tideNote}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
