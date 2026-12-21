import {Droplets, Eye, Gauge, Sun, Wind} from 'lucide-react';
import type {WeatherResponse} from '../types/weather';
import {
  formatTemp,
  getAirGradeBarClass,
  getAirGradeTextClass,
  getHumidityComfort,
  getUvLabel,
  type TempUnit,
} from '../utils/weatherFormat';

interface AirMetricsProps {
  weather: WeatherResponse;
  unit: TempUnit;
}

export function AirMetrics({weather, unit}: AirMetricsProps) {
  const {current, airQuality} = weather;

  const pm10Pct = airQuality.pm10 !== null ? Math.min(100, Math.round((airQuality.pm10 / 150) * 100)) : 0;
  const pm25Pct = airQuality.pm25 !== null ? Math.min(100, Math.round((airQuality.pm25 / 75) * 100)) : 0;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200/80 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-slate-100 overflow-hidden">
      {/* 미세먼지 & 초미세먼지 */}
      <div className="p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">대기질</span>
          <span className="text-[11px] text-slate-400">환경부 기준</span>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex items-baseline justify-between text-sm mb-1.5">
              <span className="text-slate-600">미세먼지</span>
              <span className="tabular-nums">
                <strong className={`font-semibold ${getAirGradeTextClass(airQuality.pm10Grade)}`}>
                  {airQuality.pm10Grade}
                </strong>
                {airQuality.pm10 !== null && (
                  <span className="text-xs text-slate-500 ml-1.5">{airQuality.pm10} ㎍/㎥</span>
                )}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getAirGradeBarClass(airQuality.pm10Grade)}`}
                style={{width: `${airQuality.pm10 !== null ? Math.max(8, pm10Pct) : 0}%`}}
              />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between text-sm mb-1.5">
              <span className="text-slate-600">초미세먼지</span>
              <span className="tabular-nums">
                <strong className={`font-semibold ${getAirGradeTextClass(airQuality.pm25Grade)}`}>
                  {airQuality.pm25Grade}
                </strong>
                {airQuality.pm25 !== null && (
                  <span className="text-xs text-slate-500 ml-1.5">{airQuality.pm25} ㎍/㎥</span>
                )}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getAirGradeBarClass(airQuality.pm25Grade)}`}
                style={{width: `${airQuality.pm25 !== null ? Math.max(8, pm25Pct) : 0}%`}}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 습도 & 이슬점 */}
      <div className="p-5 flex flex-col justify-between gap-4 border-t sm:border-t-0 lg:border-t-0 border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">습도</span>
          <Droplets className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
        </div>
        <div>
          <div className="text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
            {current.humidity}
            <span className="text-lg font-medium text-slate-400 ml-0.5">%</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {getHumidityComfort(current.humidity)}
            {current.dewPointC !== null && (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>이슬점 {formatTemp(current.dewPointC, unit)}</span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* 바람 */}
      <div className="p-5 flex flex-col justify-between gap-4 border-t lg:border-t-0 border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">바람</span>
          <Wind className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
        </div>
        <div>
          <div className="text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
            {current.windMs.toFixed(1)}
            <span className="text-base font-medium text-slate-400 ml-1">m/s</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {current.windDirectionLabel}
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{current.windDeg}°</span>
          </p>
        </div>
      </div>

      {/* 자외선 / 기압 / 가시거리 */}
      <div className="p-5 flex flex-col justify-between gap-4 border-t lg:border-t-0 border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            {current.uvIndex !== null ? '자외선 지수' : '기압'}
          </span>
          {current.uvIndex !== null ? (
            <Sun className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
          ) : (
            <Gauge className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
          )}
        </div>
        <div>
          {current.uvIndex !== null ? (
            <div className="text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              {current.uvIndex.toFixed(1)}
              <span className="text-base font-medium text-slate-500 ml-2">
                {getUvLabel(current.uvIndex)}
              </span>
            </div>
          ) : (
            <div className="text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              {current.pressureHpa}
              <span className="text-base font-medium text-slate-400 ml-1">hPa</span>
            </div>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 tabular-nums">
            {current.uvIndex !== null && (
              <span>기압 {current.pressureHpa} hPa</span>
            )}
            {current.uvIndex !== null && current.visibilityKm !== null && (
              <span aria-hidden="true">·</span>
            )}
            {current.visibilityKm !== null && (
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3 h-3 text-slate-400" strokeWidth={1.75} />
                가시거리 {current.visibilityKm} km
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
