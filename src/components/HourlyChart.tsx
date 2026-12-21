import {Droplets, Wind} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {HourlyForecastItem} from '../types/weather';
import {convertTemp, formatTemp, type TempUnit} from '../utils/weatherFormat';
import {WeatherIcon} from './WeatherIcon';

interface HourlyChartProps {
  hourly: HourlyForecastItem[];
  unit: TempUnit;
}

type ChartMode = 'temp' | 'precip';

export function HourlyChart({hourly, unit}: HourlyChartProps) {
  const [mode, setMode] = useState<ChartMode>('temp');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const items = useMemo(() => hourly.slice(0, 12), [hourly]);
  const safeIdx = Math.min(selectedIdx, Math.max(0, items.length - 1));
  const activeItem = items[safeIdx];

  const chart = useMemo(() => {
    if (items.length === 0) return null;
    const width = 760;
    const height = 108;
    const padX = 28;
    const padTop = 26;
    const padBottom = 16;
    const innerW = width - padX * 2;
    const innerH = height - padTop - padBottom;

    const temps = items.map((d) => convertTemp(d.tempC, unit));
    const minVal = Math.min(...temps);
    const maxVal = Math.max(...temps);
    const span = Math.max(2, maxVal - minVal);

    const points = items.map((item, idx) => {
      const x = items.length > 1 ? padX + (idx / (items.length - 1)) * innerW : width / 2;
      const val = convertTemp(item.tempC, unit);
      const y = padTop + (1 - (val - minVal) / span) * innerH;
      return {x, y, val, item, idx};
    });

    let linePath = '';
    if (points.length > 0) {
      linePath = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cx = (prev.x + curr.x) / 2;
        linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
      }
    }

    const last = points[points.length - 1];
    const first = points[0];
    const areaPath =
      linePath && first && last
        ? `${linePath} L ${last.x} ${height} L ${first.x} ${height} Z`
        : '';

    return {width, height, points, linePath, areaPath};
  }, [items, unit]);

  if (items.length === 0) return null;

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 tracking-tight">시간별 예보</h2>
          {activeItem && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums">
              <span className="font-medium text-slate-700">{activeItem.hourLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeItem.conditionLabel}</span>
              <span aria-hidden="true">·</span>
              <span>체감 {formatTemp(activeItem.feelsLikeC, unit)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3 h-3 text-sky-600" strokeWidth={1.75} />
                강수 {activeItem.precipProbability}%
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Wind className="w-3 h-3 text-slate-400" strokeWidth={1.75} />
                {activeItem.windMs.toFixed(1)} m/s
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0" role="tablist" aria-label="시간별 예보 보기 방식">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'temp'}
            onClick={() => setMode('temp')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
              mode === 'temp'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            기온
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'precip'}
            onClick={() => setMode('precip')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
              mode === 'precip'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            강수확률
          </button>
        </div>
      </div>

      <div className="overflow-x-auto no-scrollbar -mx-2 px-2">
        <div className="min-w-[660px]">
          {mode === 'temp' && chart && (
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              className="w-full h-[108px] overflow-visible"
              role="img"
              aria-label="시간별 기온 변화 그래프"
            >
              <defs>
                <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={chart.areaPath} fill="url(#tempAreaGrad)" />
              <path
                d={chart.linePath}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {chart.points.map((pt) => {
                const isSelected = pt.idx === safeIdx;
                return (
                  <g
                    key={pt.item.timeIso}
                    className="cursor-pointer"
                    onClick={() => setSelectedIdx(pt.idx)}
                    onMouseEnter={() => setSelectedIdx(pt.idx)}
                  >
                    <rect
                      x={pt.x - 24}
                      y={0}
                      width={48}
                      height={chart.height}
                      fill="transparent"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 11}
                      textAnchor="middle"
                      className={`text-[12px] tabular-nums transition-colors ${
                        isSelected ? 'fill-slate-900 font-semibold' : 'fill-slate-600 font-medium'
                      }`}
                    >
                      {pt.val}°
                    </text>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 4.5 : 3}
                      fill={isSelected ? '#2563EB' : '#FFFFFF'}
                      stroke="#2563EB"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {mode === 'precip' && (
            <div className="grid grid-cols-12 gap-2 h-[108px] items-end px-2 pb-2">
              {items.map((item, idx) => {
                const barHeight = Math.max(4, Math.round((item.precipProbability / 100) * 68));
                const isSelected = idx === safeIdx;
                return (
                  <button
                    key={item.timeIso}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className="flex flex-col items-center justify-end gap-1.5 h-full group"
                  >
                    <span
                      className={`text-[12px] tabular-nums ${
                        isSelected ? 'font-semibold text-sky-700' : 'font-medium text-slate-600'
                      }`}
                    >
                      {item.precipProbability}%
                    </span>
                    <div className="w-full max-w-[26px] flex-1 max-h-[68px] bg-slate-100 rounded-md flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-md transition-all duration-200 ${
                          isSelected ? 'bg-sky-600' : 'bg-sky-400/75 group-hover:bg-sky-500'
                        }`}
                        style={{height: `${barHeight}px`}}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-12 gap-1 mt-3 pt-3 border-t border-slate-100">
            {items.map((item, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={item.timeIso}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  className={`flex flex-col items-center gap-1.5 py-2 rounded-lg transition-colors duration-150 ${
                    isSelected ? 'bg-slate-100/90 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <WeatherIcon condition={item.condition} isDay={item.isDay} className="w-4 h-4" />
                  <span className={`text-xs tabular-nums whitespace-nowrap ${isSelected ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                    {item.hourLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
