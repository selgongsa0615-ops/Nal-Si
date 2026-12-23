import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import type {
  AirQualityData,
  AirQualityGrade,
  CityLocation,
  DailyForecastItem,
  HourlyForecastItem,
  WeatherConditionKind,
  WeatherResponse,
} from './src/types/weather.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const KOREAN_CITIES: CityLocation[] = [
  {id: 'kr-seoul', name: '서울', region: '서울특별시', country: '대한민국', lat: 37.5665, lon: 126.978},
  {id: 'kr-busan', name: '부산', region: '부산광역시', country: '대한민국', lat: 35.1796, lon: 129.0756},
  {id: 'kr-incheon', name: '인천', region: '인천광역시', country: '대한민국', lat: 37.4563, lon: 126.7052},
  {id: 'kr-daegu', name: '대구', region: '대구광역시', country: '대한민국', lat: 35.8714, lon: 128.6014},
  {id: 'kr-daejeon', name: '대전', region: '대전광역시', country: '대한민국', lat: 36.3504, lon: 127.3845},
  {id: 'kr-gwangju', name: '광주', region: '광주광역시', country: '대한민국', lat: 35.1595, lon: 126.8526},
  {id: 'kr-ulsan', name: '울산', region: '울산광역시', country: '대한민국', lat: 35.5384, lon: 129.3114},
  {id: 'kr-sejong', name: '세종', region: '세종특별자치시', country: '대한민국', lat: 36.48, lon: 127.289},
  {id: 'kr-jeju', name: '제주', region: '제주특별자치도', country: '대한민국', lat: 33.4996, lon: 126.5312},
  {id: 'kr-seogwipo', name: '서귀포', region: '제주특별자치도', country: '대한민국', lat: 33.2541, lon: 126.5601},
  {id: 'kr-suwon', name: '수원', region: '경기도', country: '대한민국', lat: 37.2636, lon: 127.0286},
  {id: 'kr-seongnam', name: '성남', region: '경기도', country: '대한민국', lat: 37.4201, lon: 127.1262},
  {id: 'kr-goyang', name: '고양', region: '경기도', country: '대한민국', lat: 37.6584, lon: 126.832},
  {id: 'kr-yongin', name: '용인', region: '경기도', country: '대한민국', lat: 37.2411, lon: 127.1776},
  {id: 'kr-gangneung', name: '강릉', region: '강원특별자치도', country: '대한민국', lat: 37.7519, lon: 128.8761},
  {id: 'kr-sokcho', name: '속초', region: '강원특별자치도', country: '대한민국', lat: 38.207, lon: 128.5918},
  {id: 'kr-chuncheon', name: '춘천', region: '강원특별자치도', country: '대한민국', lat: 37.8813, lon: 127.7298},
  {id: 'kr-wonju', name: '원주', region: '강원특별자치도', country: '대한민국', lat: 37.3422, lon: 127.9202},
  {id: 'kr-cheongju', name: '청주', region: '충청북도', country: '대한민국', lat: 36.6424, lon: 127.489},
  {id: 'kr-cheonan', name: '천안', region: '충청남도', country: '대한민국', lat: 36.8151, lon: 127.1139},
  {id: 'kr-jeonju', name: '전주', region: '전북특별자치도', country: '대한민국', lat: 35.8242, lon: 127.148},
  {id: 'kr-yeosu', name: '여수', region: '전라남도', country: '대한민국', lat: 34.7604, lon: 127.6622},
  {id: 'kr-mokpo', name: '목포', region: '전라남도', country: '대한민국', lat: 34.8118, lon: 126.3922},
  {id: 'kr-gyeongju', name: '경주', region: '경상북도', country: '대한민국', lat: 35.8562, lon: 129.2247},
  {id: 'kr-pohang', name: '포항', region: '경상북도', country: '대한민국', lat: 36.019, lon: 129.3435},
  {id: 'kr-changwon', name: '창원', region: '경상남도', country: '대한민국', lat: 35.228, lon: 128.6811},
  {id: 'kr-jinju', name: '진주', region: '경상남도', country: '대한민국', lat: 35.18, lon: 128.1076},
  {id: 'kr-gangnam', name: '강남구', region: '서울특별시', country: '대한민국', lat: 37.5172, lon: 127.0473},
  {id: 'jp-tokyo', name: '도쿄', region: '도쿄도', country: '일본', lat: 35.6762, lon: 139.6503},
  {id: 'jp-osaka', name: '오사카', region: '오사카부', country: '일본', lat: 34.6937, lon: 135.5023},
  {id: 'jp-fukuoka', name: '후쿠오카', region: '후쿠오카현', country: '일본', lat: 33.5902, lon: 130.4017},
  {id: 'jp-sapporo', name: '삿포로', region: '홋카이도', country: '일본', lat: 43.0618, lon: 141.3545},
  {id: 'us-nyc', name: '뉴욕', region: 'New York', country: '미국', lat: 40.7128, lon: -74.006},
  {id: 'us-la', name: '로스앤젤레스', region: 'California', country: '미국', lat: 34.0522, lon: -118.2437},
  {id: 'us-sf', name: '샌프란시스코', region: 'California', country: '미국', lat: 37.7749, lon: -122.4194},
  {id: 'gb-london', name: '런던', region: 'England', country: '영국', lat: 51.5074, lon: -0.1278},
  {id: 'fr-paris', name: '파리', region: 'Île-de-France', country: '프랑스', lat: 48.8566, lon: 2.3522},
  {id: 'tw-taipei', name: '타이베이', region: '대만', country: '대만', lat: 25.033, lon: 121.5654},
  {id: 'th-bangkok', name: '방콕', region: '태국', country: '태국', lat: 13.7563, lon: 100.5018},
  {id: 'sg-singapore', name: '싱가포르', region: 'Singapore', country: '싱가포르', lat: 1.3521, lon: 103.8198},
  {id: 'au-sydney', name: '시드니', region: 'NSW', country: '호주', lat: -33.8688, lon: 151.2093},
];

function getWindDirectionKorean(deg: number): string {
  const dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  const normalized = ((deg % 360) + 360) % 360;
  return `${dirs[Math.round(normalized / 45) % 8]}풍`;
}

function gradePm10(value: number | null): AirQualityGrade {
  if (value === null || !Number.isFinite(value)) return '정보 없음';
  if (value <= 30) return '좋음';
  if (value <= 80) return '보통';
  if (value <= 150) return '나쁨';
  return '매우 나쁨';
}

function gradePm25(value: number | null): AirQualityGrade {
  if (value === null || !Number.isFinite(value)) return '정보 없음';
  if (value <= 15) return '좋음';
  if (value <= 35) return '보통';
  if (value <= 75) return '나쁨';
  return '매우 나쁨';
}

function mapWmoCode(code: number, isDay = true): {kind: WeatherConditionKind; label: string} {
  if (code === 0) return {kind: 'clear', label: isDay ? '맑음' : '맑은 밤'};
  if (code === 1) return {kind: 'clear', label: isDay ? '대체로 맑음' : '대체로 맑음'};
  if (code === 2) return {kind: 'partly-cloudy', label: '구름 조금'};
  if (code === 3) return {kind: 'cloudy', label: '흐림'};
  if (code === 45 || code === 48) return {kind: 'fog', label: '안개'};
  if (code >= 51 && code <= 57) return {kind: 'drizzle', label: '이슬비'};
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return {kind: 'rain', label: '비'};
  if (code === 66 || code === 67) return {kind: 'rain', label: '진눈깨비'};
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return {kind: 'snow', label: '눈'};
  if (code >= 95 && code <= 99) return {kind: 'thunderstorm', label: '천둥번개'};
  return {kind: 'cloudy', label: '흐림'};
}

function mapOwmId(id: number, description?: string): {kind: WeatherConditionKind; label: string} {
  const cleanLabel = description ? description.trim() : '';
  if (id >= 200 && id < 300) return {kind: 'thunderstorm', label: cleanLabel || '천둥번개'};
  if (id >= 300 && id < 400) return {kind: 'drizzle', label: cleanLabel || '이슬비'};
  if (id >= 500 && id < 600) return {kind: 'rain', label: cleanLabel || '비'};
  if (id >= 600 && id < 700) return {kind: 'snow', label: cleanLabel || '눈'};
  if (id >= 700 && id < 800) return {kind: 'fog', label: cleanLabel || '안개'};
  if (id === 800) return {kind: 'clear', label: cleanLabel || '맑음'};
  if (id === 801 || id === 802) return {kind: 'partly-cloudy', label: cleanLabel || '구름 조금'};
  return {kind: 'cloudy', label: cleanLabel || '흐림'};
}

function getKoreanDayLabel(dateIso: string, index: number, timezone: string): {dayLabel: string; dateShort: string} {
  const parts = dateIso.split('-').map(Number);
  const utcDate = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0));
  const weekday = new Intl.DateTimeFormat('ko-KR', {weekday: 'short', timeZone: timezone || 'UTC'}).format(utcDate);
  const dateShort = `${parts[1]}.${parts[2]}`;
  if (index === 0) return {dayLabel: '오늘', dateShort};
  if (index === 1) return {dayLabel: '내일', dateShort};
  return {dayLabel: `${weekday}요일`, dateShort};
}

function formatTimeHHMM(isoOrUnix: string | number, timezone: string): string {
  if (typeof isoOrUnix === 'string') {
    const match = isoOrUnix.match(/T(\d{2}:\d{2})/);
    if (match) return match[1];
  }
  const d = typeof isoOrUnix === 'number' ? new Date(isoOrUnix * 1000) : new Date(isoOrUnix);
  if (Number.isNaN(d.getTime())) return '--:--';
  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: timezone || 'Asia/Seoul',
  }).format(d);
}

function formatHourLabel(isoOrUnix: string | number, index: number, timezone: string): string {
  if (index === 0) return '지금';
  if (typeof isoOrUnix === 'string') {
    const match = isoOrUnix.match(/T(\d{2}):/);
    if (match) return `${Number(match[1])}시`;
  }
  const d = typeof isoOrUnix === 'number' ? new Date(isoOrUnix * 1000) : new Date(isoOrUnix);
  if (Number.isNaN(d.getTime())) return '';
  const hourStr = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: false,
    timeZone: timezone || 'Asia/Seoul',
  }).format(d);
  return `${Number(hourStr) % 24}시`;
}

function parseCoordinate(raw: unknown, min: number, max: number): number | null {
  if (typeof raw !== 'string') return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

function getConfiguredOpenWeatherKey(): string | null {
  const key = process.env.OPENWEATHER_API_KEY?.trim();
  if (!key || key === 'MY_OPENWEATHER_API_KEY') return null;
  return key;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchOpenMeteoWeather(location: CityLocation, keyFallbackNotice = false): Promise<WeatherResponse> {
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,weather_code,visibility,wind_speed_10m,uv_index,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&wind_speed_unit=ms&timezone=auto&forecast_days=7`;

  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}` +
    `&current=pm10,pm2_5&timezone=auto`;

  const [forecast, air] = await Promise.all([
    fetchJsonWithTimeout(forecastUrl),
    fetchJsonWithTimeout(airUrl).catch(() => null),
  ]);

  const timezone: string = forecast.timezone || 'Asia/Seoul';
  const current = forecast.current;
  const hourly = forecast.hourly;
  const daily = forecast.daily;

  const currentTimePrefix = String(current.time || '').slice(0, 13);
  let startIdx = 0;
  if (Array.isArray(hourly?.time)) {
    const found = hourly.time.findIndex((t: string) => String(t).slice(0, 13) >= currentTimePrefix);
    if (found >= 0) startIdx = found;
  }

  const currentHourIdx = startIdx;
  const currentUv =
    Array.isArray(hourly?.uv_index) && Number.isFinite(hourly.uv_index[currentHourIdx])
      ? Math.round(hourly.uv_index[currentHourIdx] * 10) / 10
      : null;
  const currentDew =
    Array.isArray(hourly?.dew_point_2m) && Number.isFinite(hourly.dew_point_2m[currentHourIdx])
      ? Math.round(hourly.dew_point_2m[currentHourIdx])
      : null;
  const currentVisibility =
    Array.isArray(hourly?.visibility) && Number.isFinite(hourly.visibility[currentHourIdx])
      ? Math.round((hourly.visibility[currentHourIdx] / 1000) * 10) / 10
      : null;

  const hourlyItems: HourlyForecastItem[] = [];
  if (Array.isArray(hourly?.time)) {
    for (let i = 0; i < 24 && startIdx + i < hourly.time.length; i++) {
      const idx = startIdx + i;
      const isDay = Boolean(hourly.is_day?.[idx] ?? 1);
      const mapped = mapWmoCode(Number(hourly.weather_code?.[idx] ?? 0), isDay);
      hourlyItems.push({
        timeIso: String(hourly.time[idx]),
        hourLabel: formatHourLabel(String(hourly.time[idx]), i, timezone),
        tempC: Math.round(Number(hourly.temperature_2m?.[idx] ?? 0)),
        feelsLikeC: Math.round(Number(hourly.apparent_temperature?.[idx] ?? 0)),
        precipProbability: Math.round(Number(hourly.precipitation_probability?.[idx] ?? 0)),
        windMs: Math.round(Number(hourly.wind_speed_10m?.[idx] ?? 0) * 10) / 10,
        humidity: Math.round(Number(hourly.relative_humidity_2m?.[idx] ?? 0)),
        condition: mapped.kind,
        conditionLabel: mapped.label,
        isDay,
      });
    }
  }

  const dailyItems: DailyForecastItem[] = [];
  if (Array.isArray(daily?.time)) {
    for (let i = 0; i < Math.min(7, daily.time.length); i++) {
      const dateIso = String(daily.time[i]);
      const {dayLabel, dateShort} = getKoreanDayLabel(dateIso, i, timezone);
      const mapped = mapWmoCode(Number(daily.weather_code?.[i] ?? 0), true);
      dailyItems.push({
        dateIso,
        dayLabel,
        dateShort,
        minC: Math.round(Number(daily.temperature_2m_min?.[i] ?? 0)),
        maxC: Math.round(Number(daily.temperature_2m_max?.[i] ?? 0)),
        precipProbability: Math.round(Number(daily.precipitation_probability_max?.[i] ?? 0)),
        uvMax: Number.isFinite(daily.uv_index_max?.[i]) ? Math.round(Number(daily.uv_index_max[i])) : null,
        condition: mapped.kind,
        conditionLabel: mapped.label,
      });
    }
  }

  const pm10Val = Number.isFinite(air?.current?.pm10) ? Math.round(Number(air.current.pm10)) : null;
  const pm25Val = Number.isFinite(air?.current?.pm2_5) ? Math.round(Number(air.current.pm2_5)) : null;
  const airQuality: AirQualityData = {
    pm10: pm10Val,
    pm25: pm25Val,
    pm10Grade: gradePm10(pm10Val),
    pm25Grade: gradePm25(pm25Val),
  };

  const isDay = Boolean(current.is_day ?? 1);
  const currentCond = mapWmoCode(Number(current.weather_code ?? 0), isDay);
  const windDeg = Math.round(Number(current.wind_direction_10m ?? 0));

  return {
    location,
    source: 'open-meteo',
    keyFallbackNotice,
    updatedAtIso: new Date().toISOString(),
    timezone,
    current: {
      tempC: Math.round(Number(current.temperature_2m ?? 0)),
      feelsLikeC: Math.round(Number(current.apparent_temperature ?? 0)),
      humidity: Math.round(Number(current.relative_humidity_2m ?? 0)),
      dewPointC: currentDew,
      windMs: Math.round(Number(current.wind_speed_10m ?? 0) * 10) / 10,
      windDeg,
      windDirectionLabel: getWindDirectionKorean(windDeg),
      pressureHpa: Math.round(Number(current.pressure_msl ?? 1013)),
      uvIndex: currentUv,
      visibilityKm: currentVisibility,
      condition: currentCond.kind,
      conditionLabel: currentCond.label,
      isDay,
      todayMinC: dailyItems[0]?.minC ?? Math.round(Number(current.temperature_2m ?? 0)),
      todayMaxC: dailyItems[0]?.maxC ?? Math.round(Number(current.temperature_2m ?? 0)),
      sunriseTime: daily?.sunrise?.[0] ? formatTimeHHMM(String(daily.sunrise[0]), timezone) : '--:--',
      sunsetTime: daily?.sunset?.[0] ? formatTimeHHMM(String(daily.sunset[0]), timezone) : '--:--',
    },
    airQuality,
    hourly: hourlyItems,
    daily: dailyItems,
  };
}

async function fetchOpenWeatherMapWeather(location: CityLocation, apiKey: string): Promise<WeatherResponse> {
  const encodedKey = encodeURIComponent(apiKey);
  const base = 'https://api.openweathermap.org/data/2.5';

  const [curr, forecast, pollution] = await Promise.all([
    fetchJsonWithTimeout(`${base}/weather?lat=${location.lat}&lon=${location.lon}&units=metric&lang=kr&appid=${encodedKey}`),
    fetchJsonWithTimeout(`${base}/forecast?lat=${location.lat}&lon=${location.lon}&units=metric&lang=kr&appid=${encodedKey}`),
    fetchJsonWithTimeout(`${base}/air_pollution?lat=${location.lat}&lon=${location.lon}&appid=${encodedKey}`).catch(() => null),
  ]);

  const timezone = 'Asia/Seoul';
  const tzOffsetSec = Number(curr.timezone ?? 32400);
  const toLocalDateIso = (unixSec: number): string => {
    const shifted = new Date((unixSec + tzOffsetSec) * 1000);
    return shifted.toISOString().slice(0, 10);
  };
  const toLocalHHMM = (unixSec: number): string => {
    const shifted = new Date((unixSec + tzOffsetSec) * 1000);
    return shifted.toISOString().slice(11, 16);
  };

  const nowSec = Number(curr.dt ?? Math.floor(Date.now() / 1000));
  const sunriseSec = Number(curr.sys?.sunrise ?? 0);
  const sunsetSec = Number(curr.sys?.sunset ?? 0);
  const isDay = sunriseSec && sunsetSec ? nowSec >= sunriseSec && nowSec < sunsetSec : true;

  const w0 = curr.weather?.[0];
  const currentCond = mapOwmId(Number(w0?.id ?? 800), w0?.description);
  const windDeg = Math.round(Number(curr.wind?.deg ?? 0));

  const hourlyItems: HourlyForecastItem[] = [
    {
      timeIso: new Date(nowSec * 1000).toISOString(),
      hourLabel: '지금',
      tempC: Math.round(Number(curr.main?.temp ?? 0)),
      feelsLikeC: Math.round(Number(curr.main?.feels_like ?? 0)),
      precipProbability: 0,
      windMs: Math.round(Number(curr.wind?.speed ?? 0) * 10) / 10,
      humidity: Math.round(Number(curr.main?.humidity ?? 0)),
      condition: currentCond.kind,
      conditionLabel: currentCond.label,
      isDay,
    },
  ];

  const list: any[] = Array.isArray(forecast?.list) ? forecast.list : [];
  for (let i = 0; i < Math.min(15, list.length); i++) {
    const item = list[i];
    const iw = item.weather?.[0];
    const mapped = mapOwmId(Number(iw?.id ?? 800), iw?.description);
    const localHour = Number(toLocalHHMM(Number(item.dt)).slice(0, 2));
    hourlyItems.push({
      timeIso: new Date(Number(item.dt) * 1000).toISOString(),
      hourLabel: `${localHour}시`,
      tempC: Math.round(Number(item.main?.temp ?? 0)),
      feelsLikeC: Math.round(Number(item.main?.feels_like ?? 0)),
      precipProbability: Math.round(Number(item.pop ?? 0) * 100),
      windMs: Math.round(Number(item.wind?.speed ?? 0) * 10) / 10,
      humidity: Math.round(Number(item.main?.humidity ?? 0)),
      condition: mapped.kind,
      conditionLabel: mapped.label,
      isDay: localHour >= 6 && localHour < 19,
    });
  }

  const dailyMap = new Map<
    string,
    {min: number; max: number; pop: number; condId: number; desc: string}
  >();
  for (const item of list) {
    const dateKey = toLocalDateIso(Number(item.dt));
    const tMin = Number(item.main?.temp_min ?? item.main?.temp ?? 0);
    const tMax = Number(item.main?.temp_max ?? item.main?.temp ?? 0);
    const pop = Number(item.pop ?? 0) * 100;
    const iw = item.weather?.[0];
    const existing = dailyMap.get(dateKey);
    if (!existing) {
      dailyMap.set(dateKey, {
        min: tMin,
        max: tMax,
        pop,
        condId: Number(iw?.id ?? 800),
        desc: iw?.description || '',
      });
    } else {
      existing.min = Math.min(existing.min, tMin);
      existing.max = Math.max(existing.max, tMax);
      existing.pop = Math.max(existing.pop, pop);
    }
  }

  const dailyItems: DailyForecastItem[] = Array.from(dailyMap.entries())
    .slice(0, 7)
    .map(([dateIso, val], idx) => {
      const {dayLabel, dateShort} = getKoreanDayLabel(dateIso, idx, timezone);
      const mapped = mapOwmId(val.condId, val.desc);
      return {
        dateIso,
        dayLabel,
        dateShort,
        minC: Math.round(val.min),
        maxC: Math.round(val.max),
        precipProbability: Math.round(val.pop),
        uvMax: null,
        condition: mapped.kind,
        conditionLabel: mapped.label,
      };
    });

  const pm10Val = Number.isFinite(pollution?.list?.[0]?.components?.pm10)
    ? Math.round(Number(pollution.list[0].components.pm10))
    : null;
  const pm25Val = Number.isFinite(pollution?.list?.[0]?.components?.pm2_5)
    ? Math.round(Number(pollution.list[0].components.pm2_5))
    : null;

  const tempC = Number(curr.main?.temp ?? 0);
  const humidity = Number(curr.main?.humidity ?? 0);
  const dewPointC = Number.isFinite(humidity) && humidity > 0
    ? Math.round(tempC - (100 - humidity) / 5)
    : null;

  return {
    location: {
      ...location,
      name: location.name || curr.name || '현재 위치',
    },
    source: 'openweather',
    updatedAtIso: new Date().toISOString(),
    timezone,
    current: {
      tempC: Math.round(tempC),
      feelsLikeC: Math.round(Number(curr.main?.feels_like ?? tempC)),
      humidity: Math.round(humidity),
      dewPointC,
      windMs: Math.round(Number(curr.wind?.speed ?? 0) * 10) / 10,
      windDeg,
      windDirectionLabel: getWindDirectionKorean(windDeg),
      pressureHpa: Math.round(Number(curr.main?.pressure ?? 1013)),
      uvIndex: null,
      visibilityKm: Number.isFinite(curr.visibility) ? Math.round((curr.visibility / 1000) * 10) / 10 : null,
      condition: currentCond.kind,
      conditionLabel: currentCond.label,
      isDay,
      todayMinC: dailyItems[0]?.minC ?? Math.round(Number(curr.main?.temp_min ?? tempC)),
      todayMaxC: dailyItems[0]?.maxC ?? Math.round(Number(curr.main?.temp_max ?? tempC)),
      sunriseTime: sunriseSec ? toLocalHHMM(sunriseSec) : '--:--',
      sunsetTime: sunsetSec ? toLocalHHMM(sunsetSec) : '--:--',
    },
    airQuality: {
      pm10: pm10Val,
      pm25: pm25Val,
      pm10Grade: gradePm10(pm10Val),
      pm25Grade: gradePm25(pm25Val),
    },
    hourly: hourlyItems,
    daily: dailyItems,
  };
}

function findNearestKoreanCity(lat: number, lon: number): CityLocation {
  let best = KOREAN_CITIES[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const city of KOREAN_CITIES) {
    const dLat = city.lat - lat;
    const dLon = city.lon - lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  if (bestDist < 1.5) {
    return {...best, lat, lon};
  }
  return {
    id: `coord-${lat.toFixed(2)}-${lon.toFixed(2)}`,
    name: '현재 위치',
    country: '',
    lat,
    lon,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({results: KOREAN_CITIES.slice(0, 8)});
      return;
    }

    const qLower = q.toLowerCase();
    const qBase = qLower.replace(/[시군구]$/, '');
    const localMatches = KOREAN_CITIES.filter((c) => {
      const cName = c.name.toLowerCase();
      return (
        cName.includes(qLower) ||
        (qBase.length >= 2 && cName === qBase) ||
        (c.region && c.region.toLowerCase().includes(qLower)) ||
        c.country.toLowerCase().includes(qLower)
      );
    });

    try {
      const queries = [q];
      if (/[가-힣]/.test(q) && !/[시군구읍면동리]$/.test(q) && q.length >= 2 && q.length <= 5) {
        queries.push(`${q}시`, `${q}군`, `${q}구`);
      }

      const payloads = await Promise.all(
        queries.map((term) =>
          fetchJsonWithTimeout(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=6&language=ko&format=json`,
            5000,
          ).catch(() => null),
        ),
      );

      const ranked: {city: CityLocation; score: number; population: number}[] = [];
      for (const data of payloads) {
        if (!Array.isArray(data?.results)) continue;
        for (const r of data.results) {
          const admin1 = r.admin1 ? String(r.admin1).trim() : '';
          const admin2 = r.admin2 ? String(r.admin2).trim() : '';
          const name = String(r.name || '').trim();
          const regionParts: string[] = [];
          if (admin1) regionParts.push(admin1);
          if (admin2 && admin2 !== admin1 && admin2 !== name) regionParts.push(admin2);

          let score = 0;
          const nameLower = name.toLowerCase();
          if (r.country_code === 'KR') score += 1000;
          if (nameLower === qLower) score += 400;
          else if (
            nameLower === `${qLower}시` ||
            nameLower === `${qLower}군` ||
            nameLower === `${qLower}구`
          ) {
            score += 450;
          } else if (nameLower.startsWith(qLower)) {
            score += 200;
          }
          if (Number(r.population) > 0) score += 150;

          ranked.push({
            city: {
              id: `om-${r.id ?? `${r.latitude}-${r.longitude}`}`,
              name,
              region: regionParts.length > 0 ? regionParts.join(' ') : undefined,
              country: r.country ? String(r.country) : '',
              lat: Number(r.latitude),
              lon: Number(r.longitude),
            },
            score,
            population: Number(r.population) || 0,
          });
        }
      }

      ranked.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.population - a.population;
      });

      const seen = new Set<string>();
      const merged: CityLocation[] = [];
      for (const item of [...localMatches, ...ranked.map((r) => r.city)]) {
        const coordKey = `${item.lat.toFixed(2)}-${item.lon.toFixed(2)}`;
        if (!seen.has(coordKey)) {
          seen.add(coordKey);
          merged.push(item);
        }
      }
      res.json({results: merged.slice(0, 8)});
    } catch {
      res.json({results: localMatches.slice(0, 8)});
    }
  });

  app.get('/api/reverse', async (req, res) => {
    const lat = parseCoordinate(req.query.lat, -90, 90);
    const lon = parseCoordinate(req.query.lon, -180, 180);
    if (lat === null || lon === null) {
      res.status(400).json({error: '올바른 좌표가 필요합니다.'});
      return;
    }

    const owmKey = getConfiguredOpenWeatherKey();
    if (owmKey) {
      try {
        const url = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${encodeURIComponent(owmKey)}`;
        const arr = await fetchJsonWithTimeout(url, 4000);
        if (Array.isArray(arr) && arr[0]) {
          const item = arr[0];
          const localName = item.local_names?.ko || item.name || '현재 위치';
          res.json({
            location: {
              id: `geo-${lat.toFixed(2)}-${lon.toFixed(2)}`,
              name: String(localName),
              region: item.state ? String(item.state) : undefined,
              country: item.country === 'KR' ? '대한민국' : String(item.country || ''),
              lat,
              lon,
            },
          });
          return;
        }
      } catch {
        // fallback below
      }
    }

    res.json({location: findNearestKoreanCity(lat, lon)});
  });

  app.get('/api/weather', async (req, res) => {
    const lat = parseCoordinate(req.query.lat, -90, 90);
    const lon = parseCoordinate(req.query.lon, -180, 180);
    if (lat === null || lon === null) {
      res.status(400).json({error: '유효한 위도와 경도 값이 필요합니다.'});
      return;
    }

    const name = typeof req.query.name === 'string' && req.query.name.trim()
      ? req.query.name.trim().slice(0, 80)
      : '서울';
    const region = typeof req.query.region === 'string' && req.query.region.trim()
      ? req.query.region.trim().slice(0, 80)
      : undefined;
    const country = typeof req.query.country === 'string'
      ? req.query.country.trim().slice(0, 80)
      : '대한민국';
    const id = typeof req.query.id === 'string' && req.query.id.trim()
      ? req.query.id.trim().slice(0, 80)
      : `coord-${lat.toFixed(3)}-${lon.toFixed(3)}`;

    const location: CityLocation = {id, name, region, country, lat, lon};
    const owmKey = getConfiguredOpenWeatherKey();

    if (owmKey) {
      try {
        const data = await fetchOpenWeatherMapWeather(location, owmKey);
        res.json(data);
        return;
      } catch {
        // Transparent fallback to live Open-Meteo if the key is invalid or rate-limited
        try {
          const fallback = await fetchOpenMeteoWeather(location, true);
          res.json(fallback);
          return;
        } catch {
          res.status(502).json({error: '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'});
          return;
        }
      }
    }

    try {
      const data = await fetchOpenMeteoWeather(location, false);
      res.json(data);
    } catch {
      res.status(502).json({error: '날씨 정보를 불러오지 못했습니다. 네트워크 상태를 확인해 주세요.'});
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`오늘날씨 서버 실행 중: http://localhost:${PORT}`);
  });
}

startServer();
