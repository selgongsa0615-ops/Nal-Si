import {
  AlertCircle,
  Bookmark,
  LocateFixed,
  RefreshCw,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {AirMetrics} from './components/AirMetrics';
import {CitySearchBar} from './components/CitySearchBar';
import {DailyForecast} from './components/DailyForecast';
import {HourlyChart} from './components/HourlyChart';
import {WeatherIcon} from './components/WeatherIcon';
import type {CityLocation, WeatherResponse} from './types/weather';
import {
  convertTemp,
  DEFAULT_CITY,
  formatKoreanDate,
  formatTemp,
  getHeroBackdrop,
  getHeroFallbackGradient,
  PRESET_CITIES,
  type TempUnit,
} from './utils/weatherFormat';

const STORAGE_SAVED_KEY = 'oneul_weather_saved_cities_v1';
const STORAGE_ACTIVE_KEY = 'oneul_weather_active_city_v1';
const STORAGE_UNIT_KEY = 'oneul_weather_unit_v1';

function readStoredCities(): CityLocation[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return PRESET_CITIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return PRESET_CITIES;
}

function readStoredActiveCity(): CityLocation {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return DEFAULT_CITY;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CITY;
}

function readStoredUnit(): TempUnit {
  try {
    const raw = localStorage.getItem(STORAGE_UNIT_KEY);
    if (raw === 'F' || raw === 'C') return raw;
  } catch {
    // ignore storage errors
  }
  return 'C';
}

export default function App() {
  const [savedCities, setSavedCities] = useState<CityLocation[]>(readStoredCities);
  const [activeCity, setActiveCity] = useState<CityLocation>(readStoredActiveCity);
  const [unit, setUnit] = useState<TempUnit>(readStoredUnit);

  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  const fetchWeather = useCallback(async (city: CityLocation, isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    setHeroImgFailed(false);

    try {
      const params = new URLSearchParams({
        lat: String(city.lat),
        lon: String(city.lon),
        name: city.name,
        country: city.country || '',
        id: city.id,
      });
      if (city.region) params.set('region', city.region);

      const res = await fetch(`/api/weather?${params.toString()}`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.error || '날씨 정보를 불러오지 못했습니다.');
      }
      const data: WeatherResponse = await res.json();
      setWeather(data);
    } catch (err: any) {
      setError(err?.message || '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(activeCity, false);
  }, [activeCity, fetchWeather]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedCities));
    } catch {
      // ignore
    }
  }, [savedCities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(activeCity));
    } catch {
      // ignore
    }
  }, [activeCity]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, unit);
    } catch {
      // ignore
    }
  }, [unit]);

  const isSaved = savedCities.some(
    (c) => c.id === activeCity.id || (Math.abs(c.lat - activeCity.lat) < 0.01 && Math.abs(c.lon - activeCity.lon) < 0.01),
  );

  const toggleSaveCity = () => {
    if (isSaved) {
      setSavedCities((prev) =>
        prev.filter(
          (c) => !(c.id === activeCity.id || (Math.abs(c.lat - activeCity.lat) < 0.01 && Math.abs(c.lon - activeCity.lon) < 0.01)),
        ),
      );
    } else {
      setSavedCities((prev) => [...prev.slice(0, 7), activeCity]);
    }
  };

  const removeSavedCity = (city: CityLocation) => {
    setSavedCities((prev) => prev.filter((c) => c.id !== city.id));
  };

  const handleSelectCity = (city: CityLocation) => {
    setGeoNotice(null);
    setActiveCity(city);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice('이 브라우저에서는 위치 정보 기능을 사용할 수 없습니다.');
      return;
    }
    setLocating(true);
    setGeoNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const res = await fetch(`/api/reverse?lat=${lat}&lon=${lon}`);
          if (res.ok) {
            const data = await res.json();
            if (data?.location) {
              setActiveCity(data.location);
              return;
            }
          }
          setActiveCity({
            id: `geo-${lat.toFixed(2)}-${lon.toFixed(2)}`,
            name: '현재 위치',
            country: '',
            lat,
            lon,
          });
        } catch {
          setGeoNotice('현재 위치의 도시명을 확인하지 못했습니다.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setGeoNotice('위치 접근 권한이 허용되지 않았습니다. 도시를 검색해 주세요.');
      },
      {timeout: 7000, maximumAge: 300000},
    );
  };

  const heroBackdrop = weather ? getHeroBackdrop(weather.current.condition, weather.current.isDay) : '';
  const heroGradient = weather
    ? getHeroFallbackGradient(weather.current.condition, weather.current.isDay)
    : 'from-slate-700 via-slate-600 to-slate-800';

  const updatedLabel = weather
    ? formatKoreanDate(weather.updatedAtIso, weather.timezone)
    : '';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F9FC]/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => handleSelectCity(DEFAULT_CITY)}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Today's Weather
          </button>

          <div className="hidden sm:flex flex-1 justify-center min-w-0">
            <CitySearchBar onSelectCity={handleSelectCity} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              <span>현재 위치</span>
            </button>

            <div
              className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-lg shrink-0"
              role="group"
              aria-label="온도 단위 선택"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                className={`h-8 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  unit === 'C' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                className={`h-8 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  unit === 'F' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °F
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5 sm:space-y-6">
        {/* Mobile search bar */}
        <div className="sm:hidden">
          <CitySearchBar onSelectCity={handleSelectCity} />
        </div>

        {/* Saved cities strip */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {savedCities.map((city) => {
              const isActive =
                city.id === activeCity.id ||
                (Math.abs(city.lat - activeCity.lat) < 0.01 && Math.abs(city.lon - activeCity.lon) < 0.01);
              return (
                <div
                  key={city.id}
                  className={`inline-flex items-center rounded-lg border transition-colors shrink-0 ${
                    isActive
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200/90 text-slate-700 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className="pl-3.5 pr-2.5 py-1.5 text-xs font-medium whitespace-nowrap"
                  >
                    {city.name}
                  </button>
                  {savedCities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSavedCity(city)}
                      aria-label={`${city.name} 즐겨찾기 삭제`}
                      className={`pr-2 py-1.5 transition-colors ${
                        isActive ? 'text-slate-300 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => fetchWeather(activeCity, true)}
            disabled={loading || refreshing}
            aria-label="날씨 새로고침"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            <span className="hidden sm:inline">새로고침</span>
          </button>
        </div>

        {/* Geolocation or API key fallback notices */}
        {geoNotice && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" strokeWidth={1.75} />
              {geoNotice}
            </span>
            <button
              type="button"
              onClick={() => setGeoNotice(null)}
              className="text-amber-700 hover:text-amber-900 font-medium whitespace-nowrap"
            >
              닫기
            </button>
          </div>
        )}

        {weather?.keyFallbackNotice && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sky-50 border border-sky-200/80 text-xs text-sky-900">
            <AlertCircle className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} />
            <span>
              설정된 OpenWeatherMap API 키를 확인할 수 없어 Open-Meteo 실시간 날씨 데이터를 표시하고 있습니다.
            </span>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !weather && (
          <div className="space-y-5 animate-pulse">
            <div className="h-[280px] sm:h-[320px] rounded-2xl bg-slate-200/80" />
            <div className="h-[220px] rounded-2xl bg-white border border-slate-200/70" />
            <div className="h-[140px] rounded-2xl bg-white border border-slate-200/70" />
          </div>
        )}

        {/* Error state */}
        {error && !weather && (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-slate-900">날씨를 불러오지 못했습니다</h2>
            <p className="mt-1.5 text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => fetchWeather(activeCity, false)}
              className="mt-5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* Weather content */}
        {weather && (
          <div className={`space-y-5 sm:space-y-6 transition-opacity duration-200 ${loading ? 'opacity-65' : 'opacity-100'}`}>
            {/* Hero Weather Card */}
            <section className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${heroGradient} min-h-[270px] sm:min-h-[310px] flex flex-col justify-between p-6 sm:p-8 text-white`}>
              {!heroImgFailed && heroBackdrop && (
                <img
                  src={heroBackdrop}
                  alt={`${weather.location.name} ${weather.current.conditionLabel} 하늘`}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-slate-950/20"
              />

              {/* Hero Top Row */}
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">
                    {weather.location.name}
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-white/80">
                    {[
                      weather.location.region && weather.location.region !== weather.location.name
                        ? weather.location.region
                        : null,
                      weather.location.country || null,
                      updatedLabel || null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={toggleSaveCity}
                  aria-label={isSaved ? '즐겨찾기에서 제거' : '즐겨찾기에 추가'}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-slate-950/30 hover:bg-slate-950/45 backdrop-blur-sm border border-white/20 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Bookmark
                    className="w-3.5 h-3.5"
                    strokeWidth={1.75}
                    fill={isSaved ? 'currentColor' : 'none'}
                  />
                  <span>{isSaved ? '저장됨' : '저장'}</span>
                </button>
              </div>

              {/* Hero Bottom Row */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 mt-12">
                <div className="flex items-end gap-5">
                  <span className="text-6xl sm:text-7xl lg:text-8xl font-semibold tracking-tight leading-none tabular-nums">
                    {convertTemp(weather.current.tempC, unit)}°
                  </span>

                  <div className="pb-1.5 space-y-1">
                    <div className="flex items-center gap-2">
                      <WeatherIcon
                        condition={weather.current.condition}
                        isDay={weather.current.isDay}
                        onDark
                        className="w-6 h-6"
                      />
                      <span className="text-lg sm:text-xl font-medium">
                        {weather.current.conditionLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm text-white/85 tabular-nums">
                      <span>체감 {formatTemp(weather.current.feelsLikeC, unit)}</span>
                      <span aria-hidden="true">·</span>
                      <span>최고 {formatTemp(weather.current.todayMaxC, unit)}</span>
                      <span aria-hidden="true">·</span>
                      <span>최저 {formatTemp(weather.current.todayMinC, unit)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-xs sm:text-sm text-white/90 tabular-nums border-t sm:border-t-0 border-white/15 pt-3 sm:pt-0">
                  <div className="flex items-center gap-2">
                    <Sunrise className="w-4 h-4 text-amber-200 shrink-0" strokeWidth={1.75} />
                    <div>
                      <span className="block text-[11px] text-white/65 leading-none">일출</span>
                      <span className="font-medium mt-1 block leading-none">{weather.current.sunriseTime}</span>
                    </div>
                  </div>
                  <div className="w-px h-7 bg-white/20" aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <Sunset className="w-4 h-4 text-orange-200 shrink-0" strokeWidth={1.75} />
                    <div>
                      <span className="block text-[11px] text-white/65 leading-none">일몰</span>
                      <span className="font-medium mt-1 block leading-none">{weather.current.sunsetTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Hourly Forecast Curve */}
            <HourlyChart hourly={weather.hourly} unit={unit} />

            {/* Atmospheric Metrics Row */}
            <AirMetrics weather={weather} unit={unit} />

            {/* 7-Day Forecast */}
            <DailyForecast daily={weather.daily} unit={unit} />
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>
          오늘날씨
          {weather && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>
                기상 데이터: {weather.source === 'openweather' ? 'OpenWeatherMap' : 'Open-Meteo'}
              </span>
            </>
          )}
        </span>
        <span>
          OpenWeatherMap 키는 환경 변수 <span className="font-mono text-slate-500">OPENWEATHER_API_KEY</span>로 적용할 수 있습니다.
        </span>
      </footer>
    </div>
  );
}
