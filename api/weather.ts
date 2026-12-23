interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  url?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

type WeatherConditionKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

type AirQualityGrade = '좋음' | '보통' | '나쁨' | '매우 나쁨' | '정보 없음';

interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

function getQueryParam(req: ApiRequest, key: string): string | undefined {
  const raw = req.query?.[key];
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0];
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const val = parsed.searchParams.get(key);
      if (val !== null) return val;
    } catch {
      // ignore invalid URL
    }
  }
  return undefined;
}

function parseCoordinate(raw: string | undefined, min: number, max: number): number | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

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
  if (code === 1) return {kind: 'clear', label: '대체로 맑음'};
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

async function fetchOpenMeteoWeather(location: CityLocation, keyFallbackNotice = false) {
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

  const currentUv =
    Array.isArray(hourly?.uv_index) && Number.isFinite(hourly.uv_index[startIdx])
      ? Math.round(hourly.uv_index[startIdx] * 10) / 10
      : null;
  const currentDew =
    Array.isArray(hourly?.dew_point_2m) && Number.isFinite(hourly.dew_point_2m[startIdx])
      ? Math.round(hourly.dew_point_2m[startIdx])
      : null;
  const currentVisibility =
    Array.isArray(hourly?.visibility) && Number.isFinite(hourly.visibility[startIdx])
      ? Math.round((hourly.visibility[startIdx] / 1000) * 10) / 10
      : null;

  const hourlyItems = [];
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

  const dailyItems = [];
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

async function fetchOpenWeatherMapWeather(location: CityLocation, apiKey: string) {
  const encodedKey = encodeURIComponent(apiKey);
  const base = 'https://api.openweathermap.org/data/2.5';

  const [curr, forecast, pollution] = await Promise.all([
    fetchJsonWithTimeout(`${base}/weather?lat=${location.lat}&lon=${location.lon}&units=metric&lang=kr&appid=${encodedKey}`),
    fetchJsonWithTimeout(`${base}/forecast?lat=${location.lat}&lon=${location.lon}&units=metric&lang=kr&appid=${encodedKey}`),
    fetchJsonWithTimeout(`${base}/air_pollution?lat=${location.lat}&lon=${location.lon}&appid=${encodedKey}`).catch(() => null),
  ]);

  const timezone = 'Asia/Seoul';
  const tzOffsetSec = Number(curr.timezone ?? 32400);
  const toLocalDateIso = (unixSec: number): string => new Date((unixSec + tzOffsetSec) * 1000).toISOString().slice(0, 10);
  const toLocalHHMM = (unixSec: number): string => new Date((unixSec + tzOffsetSec) * 1000).toISOString().slice(11, 16);

  const nowSec = Number(curr.dt ?? Math.floor(Date.now() / 1000));
  const sunriseSec = Number(curr.sys?.sunrise ?? 0);
  const sunsetSec = Number(curr.sys?.sunset ?? 0);
  const isDay = sunriseSec && sunsetSec ? nowSec >= sunriseSec && nowSec < sunsetSec : true;

  const w0 = curr.weather?.[0];
  const currentCond = mapOwmId(Number(w0?.id ?? 800), w0?.description);
  const windDeg = Math.round(Number(curr.wind?.deg ?? 0));

  const hourlyItems = [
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

  const dailyMap = new Map<string, {min: number; max: number; pop: number; condId: number; desc: string}>();
  for (const item of list) {
    const dateKey = toLocalDateIso(Number(item.dt));
    const tMin = Number(item.main?.temp_min ?? item.main?.temp ?? 0);
    const tMax = Number(item.main?.temp_max ?? item.main?.temp ?? 0);
    const pop = Number(item.pop ?? 0) * 100;
    const iw = item.weather?.[0];
    const existing = dailyMap.get(dateKey);
    if (!existing) {
      dailyMap.set(dateKey, {min: tMin, max: tMax, pop, condId: Number(iw?.id ?? 800), desc: iw?.description || ''});
    } else {
      existing.min = Math.min(existing.min, tMin);
      existing.max = Math.max(existing.max, tMax);
      existing.pop = Math.max(existing.pop, pop);
    }
  }

  const dailyItems = Array.from(dailyMap.entries())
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
  const dewPointC = Number.isFinite(humidity) && humidity > 0 ? Math.round(tempC - (100 - humidity) / 5) : null;

  return {
    location: {...location, name: location.name || curr.name || '현재 위치'},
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({error: 'Method Not Allowed'});
    return;
  }

  const lat = parseCoordinate(getQueryParam(req, 'lat'), -90, 90);
  const lon = parseCoordinate(getQueryParam(req, 'lon'), -180, 180);
  if (lat === null || lon === null) {
    res.status(400).json({error: '유효한 위도와 경도 값이 필요합니다.'});
    return;
  }

  const rawName = getQueryParam(req, 'name');
  const rawRegion = getQueryParam(req, 'region');
  const rawCountry = getQueryParam(req, 'country');
  const rawId = getQueryParam(req, 'id');

  const location: CityLocation = {
    id: rawId?.trim() ? rawId.trim().slice(0, 80) : `coord-${lat.toFixed(3)}-${lon.toFixed(3)}`,
    name: rawName?.trim() ? rawName.trim().slice(0, 80) : '서울',
    region: rawRegion?.trim() ? rawRegion.trim().slice(0, 80) : undefined,
    country: rawCountry !== undefined ? rawCountry.trim().slice(0, 80) : '대한민국',
    lat,
    lon,
  };

  res.setHeader?.('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  const owmKey = getConfiguredOpenWeatherKey();
  if (owmKey) {
    try {
      const data = await fetchOpenWeatherMapWeather(location, owmKey);
      res.status(200).json(data);
      return;
    } catch {
      try {
        const fallback = await fetchOpenMeteoWeather(location, true);
        res.status(200).json(fallback);
        return;
      } catch {
        res.status(502).json({error: '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'});
        return;
      }
    }
  }

  try {
    const data = await fetchOpenMeteoWeather(location, false);
    res.status(200).json(data);
  } catch {
    res.status(502).json({error: '날씨 정보를 불러오지 못했습니다. 네트워크 상태를 확인해 주세요.'});
  }
}
