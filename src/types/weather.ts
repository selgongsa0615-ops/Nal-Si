export type WeatherConditionKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export type AirQualityGrade = '좋음' | '보통' | '나쁨' | '매우 나쁨' | '정보 없음';

export interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

export interface HourlyForecastItem {
  timeIso: string;
  hourLabel: string;
  tempC: number;
  feelsLikeC: number;
  precipProbability: number;
  windMs: number;
  humidity: number;
  condition: WeatherConditionKind;
  conditionLabel: string;
  isDay: boolean;
}

export interface DailyForecastItem {
  dateIso: string;
  dayLabel: string;
  dateShort: string;
  minC: number;
  maxC: number;
  precipProbability: number;
  uvMax: number | null;
  condition: WeatherConditionKind;
  conditionLabel: string;
}

export interface AirQualityData {
  pm10: number | null;
  pm25: number | null;
  pm10Grade: AirQualityGrade;
  pm25Grade: AirQualityGrade;
}

export interface WeatherResponse {
  location: CityLocation;
  source: 'openweather' | 'open-meteo';
  keyFallbackNotice?: boolean;
  updatedAtIso: string;
  timezone: string;
  current: {
    tempC: number;
    feelsLikeC: number;
    humidity: number;
    dewPointC: number | null;
    windMs: number;
    windDeg: number;
    windDirectionLabel: string;
    pressureHpa: number;
    uvIndex: number | null;
    visibilityKm: number | null;
    condition: WeatherConditionKind;
    conditionLabel: string;
    isDay: boolean;
    todayMinC: number;
    todayMaxC: number;
    sunriseTime: string;
    sunsetTime: string;
  };
  airQuality: AirQualityData;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}
