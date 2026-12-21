import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import type {WeatherConditionKind} from '../types/weather';

interface WeatherIconProps {
  condition: WeatherConditionKind;
  isDay?: boolean;
  className?: string;
  onDark?: boolean;
}

export function WeatherIcon({
  condition,
  isDay = true,
  className = 'w-5 h-5',
  onDark = false,
}: WeatherIconProps) {
  const tone = (lightClass: string, darkClass: string) =>
    `${className} ${onDark ? darkClass : lightClass} shrink-0`;

  switch (condition) {
    case 'clear':
      return isDay ? (
        <Sun className={tone('text-amber-500', 'text-amber-300')} strokeWidth={1.75} />
      ) : (
        <Moon className={tone('text-slate-600', 'text-slate-200')} strokeWidth={1.75} />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun className={tone('text-amber-500', 'text-amber-200')} strokeWidth={1.75} />
      ) : (
        <CloudMoon className={tone('text-slate-600', 'text-slate-200')} strokeWidth={1.75} />
      );
    case 'cloudy':
      return <Cloud className={tone('text-slate-500', 'text-slate-200')} strokeWidth={1.75} />;
    case 'fog':
      return <CloudFog className={tone('text-slate-500', 'text-slate-200')} strokeWidth={1.75} />;
    case 'drizzle':
      return <CloudDrizzle className={tone('text-sky-600', 'text-sky-300')} strokeWidth={1.75} />;
    case 'rain':
      return <CloudRain className={tone('text-blue-600', 'text-sky-300')} strokeWidth={1.75} />;
    case 'snow':
      return <CloudSnow className={tone('text-sky-500', 'text-sky-100')} strokeWidth={1.75} />;
    case 'thunderstorm':
      return <CloudLightning className={tone('text-amber-600', 'text-amber-300')} strokeWidth={1.75} />;
    default:
      return <Cloud className={tone('text-slate-500', 'text-slate-200')} strokeWidth={1.75} />;
  }
}
