import {Droplets} from 'lucide-react';
import type {DailyForecastItem} from '../types/weather';
import {convertTemp, type TempUnit} from '../utils/weatherFormat';
import {WeatherIcon} from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastItem[];
  unit: TempUnit;
}

export function DailyForecast({daily, unit}: DailyForecastProps) {
  if (daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.minC));
  const weekMax = Math.max(...daily.map((d) => d.maxC));
  const range = Math.max(1, weekMax - weekMin);

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-900 tracking-tight">주간 예보</h2>
        <span className="text-xs text-slate-500 tabular-nums">{daily.length}일 기준</span>
      </div>

      <ul className="divide-y divide-slate-100">
        {daily.map((day, idx) => {
          const leftPct = ((day.minC - weekMin) / range) * 100;
          const widthPct = Math.max(8, ((day.maxC - day.minC) / range) * 100);
          return (
            <li
              key={day.dateIso}
              className="grid grid-cols-[72px_1fr_52px_120px] sm:grid-cols-[88px_1fr_64px_180px] items-center gap-3 py-3.5"
            >
              <div className="flex flex-col leading-tight">
                <span className={`text-sm ${idx === 0 ? 'font-semibold text-slate-900' : 'font-medium text-slate-800'}`}>
                  {day.dayLabel}
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums mt-0.5">{day.dateShort}</span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <WeatherIcon condition={day.condition} isDay className="w-5 h-5" />
                <span className="text-sm text-slate-700 truncate">{day.conditionLabel}</span>
              </div>

              <div className="flex items-center justify-end gap-1 text-xs tabular-nums">
                {day.precipProbability > 0 ? (
                  <>
                    <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" strokeWidth={1.75} />
                    <span className="font-medium text-sky-700">{day.precipProbability}%</span>
                  </>
                ) : (
                  <span className="text-slate-300">0%</span>
                )}
              </div>

              <div className="flex items-center gap-2.5 tabular-nums">
                <span className="w-8 text-right text-sm text-slate-500">
                  {convertTemp(day.minC, unit)}°
                </span>
                <div className="relative flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-amber-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-sm font-semibold text-slate-900">
                  {convertTemp(day.maxC, unit)}°
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
