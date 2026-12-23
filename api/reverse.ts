interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  url?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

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
  {id: 'kr-gangneung', name: '강릉', region: '강원특별자치도', country: '대한민국', lat: 37.7519, lon: 128.8761},
  {id: 'kr-chuncheon', name: '춘천', region: '강원특별자치도', country: '대한민국', lat: 37.8813, lon: 127.7298},
  {id: 'kr-cheongju', name: '청주', region: '충청북도', country: '대한민국', lat: 36.6424, lon: 127.489},
  {id: 'kr-cheonan', name: '천안', region: '충청남도', country: '대한민국', lat: 36.8151, lon: 127.1139},
  {id: 'kr-jeonju', name: '전주', region: '전북특별자치도', country: '대한민국', lat: 35.8242, lon: 127.148},
  {id: 'kr-yeosu', name: '여수', region: '전라남도', country: '대한민국', lat: 34.7604, lon: 127.6622},
  {id: 'kr-gyeongju', name: '경주', region: '경상북도', country: '대한민국', lat: 35.8562, lon: 129.2247},
  {id: 'kr-pohang', name: '포항', region: '경상북도', country: '대한민국', lat: 36.019, lon: 129.3435},
  {id: 'kr-changwon', name: '창원', region: '경상남도', country: '대한민국', lat: 35.228, lon: 128.6811},
];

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
      // ignore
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({error: 'Method Not Allowed'});
    return;
  }

  const lat = parseCoordinate(getQueryParam(req, 'lat'), -90, 90);
  const lon = parseCoordinate(getQueryParam(req, 'lon'), -180, 180);
  if (lat === null || lon === null) {
    res.status(400).json({error: '올바른 좌표가 필요합니다.'});
    return;
  }

  const owmKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (owmKey && owmKey !== 'MY_OPENWEATHER_API_KEY') {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const resp = await fetch(
          `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${encodeURIComponent(owmKey)}`,
          {signal: controller.signal},
        );
        if (resp.ok) {
          const arr = await resp.json();
          if (Array.isArray(arr) && arr[0]) {
            const item = arr[0];
            res.status(200).json({
              location: {
                id: `geo-${lat.toFixed(2)}-${lon.toFixed(2)}`,
                name: String(item.local_names?.ko || item.name || '현재 위치'),
                region: item.state ? String(item.state) : undefined,
                country: item.country === 'KR' ? '대한민국' : String(item.country || ''),
                lat,
                lon,
              },
            });
            return;
          }
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // fallback below
    }
  }

  res.status(200).json({location: findNearestKoreanCity(lat, lon)});
}
