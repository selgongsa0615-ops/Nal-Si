import type {AirQualityGrade, CityLocation, WeatherConditionKind} from '../types/weather';

export const HERO_IMAGES = {
  clearDay: '/src/assets/images/weather_clear_day_1797857014072.jpg',
  cloudy: '/src/assets/images/weather_cloudy_1797857014517.jpg',
  rain: '/src/assets/images/weather_rain_1797857013095.jpg',
  nightCalm: '/src/assets/images/weather_night_calm_1797857016745.jpg',
} as const;

export const DEFAULT_CITY: CityLocation = {
  id: 'kr-seoul',
  name: '서울',
  region: '서울특별시',
  country: '대한민국',
  lat: 37.5665,
  lon: 126.978,
};

export const PRESET_CITIES: CityLocation[] = [
  DEFAULT_CITY,
  {id: 'kr-busan', name: '부산', region: '부산광역시', country: '대한민국', lat: 35.1796, lon: 129.0756},
  {id: 'kr-jeju', name: '제주', region: '제주특별자치도', country: '대한민국', lat: 33.4996, lon: 126.5312},
  {id: 'kr-gangneung', name: '강릉', region: '강원특별자치도', country: '대한민국', lat: 37.7519, lon: 128.8761},
];

export type TempUnit = 'C' | 'F';

export function convertTemp(tempC: number, unit: TempUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  return `${convertTemp(tempC, unit)}°`;
}

export function getHeroBackdrop(condition: WeatherConditionKind, isDay: boolean): string {
  if (!isDay) {
    if (condition === 'rain' || condition === 'drizzle' || condition === 'thunderstorm') {
      return HERO_IMAGES.rain;
    }
    return HERO_IMAGES.nightCalm;
  }
  switch (condition) {
    case 'clear':
    case 'partly-cloudy':
      return HERO_IMAGES.clearDay;
    case 'rain':
    case 'drizzle':
    case 'thunderstorm':
      return HERO_IMAGES.rain;
    case 'cloudy':
    case 'fog':
    case 'snow':
    default:
      return HERO_IMAGES.cloudy;
  }
}

export function getHeroFallbackGradient(condition: WeatherConditionKind, isDay: boolean): string {
  if (!isDay) return 'from-[#0F172A] via-[#1E293B] to-[#0B1220]';
  switch (condition) {
    case 'clear':
    case 'partly-cloudy':
      return 'from-[#1D4E89] via-[#3A7CA5] to-[#639EC2]';
    case 'rain':
    case 'drizzle':
    case 'thunderstorm':
      return 'from-[#2C3E50] via-[#415364] to-[#1F2D3D]';
    default:
      return 'from-[#475569] via-[#64748B] to-[#334155]';
  }
}

export function getAirGradeTextClass(grade: AirQualityGrade): string {
  switch (grade) {
    case '좋음':
      return 'text-emerald-700';
    case '보통':
      return 'text-sky-700';
    case '나쁨':
      return 'text-amber-700';
    case '매우 나쁨':
      return 'text-rose-700';
    default:
      return 'text-slate-500';
  }
}

export function getAirGradeBarClass(grade: AirQualityGrade): string {
  switch (grade) {
    case '좋음':
      return 'bg-emerald-600';
    case '보통':
      return 'bg-sky-600';
    case '나쁨':
      return 'bg-amber-600';
    case '매우 나쁨':
      return 'bg-rose-600';
    default:
      return 'bg-slate-300';
  }
}

export function getUvLabel(uv: number | null): string {
  if (uv === null || !Number.isFinite(uv)) return '정보 없음';
  if (uv < 3) return '낮음';
  if (uv < 6) return '보통';
  if (uv < 8) return '높음';
  if (uv < 11) return '매우 높음';
  return '위험';
}

export function getHumidityComfort(humidity: number): string {
  if (humidity < 35) return '건조한 편';
  if (humidity <= 65) return '쾌적함';
  if (humidity <= 80) return '약간 습함';
  return '습함';
}

export function formatKoreanDate(iso: string, timezone: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('ko-KR', {
      month: 'long',
      day: 'numeric',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone || 'Asia/Seoul',
    }).format(d);
  } catch {
    return '';
  }
}
