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

interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

interface RankedCity {
  city: CityLocation;
  score: number;
  population: number;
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
  {id: 'kr-miryang', name: '밀양', region: '경상남도', country: '대한민국', lat: 35.49333, lon: 128.74889},
  {id: 'kr-gimhae', name: '김해', region: '경상남도', country: '대한민국', lat: 35.23417, lon: 128.8811},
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

async function fetchJsonWithTimeout(url: string, timeoutMs = 5000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function buildSearchQueries(q: string): string[] {
  const queries = [q];
  const hasHangul = /[가-힣]/.test(q);
  const hasAdminSuffix = /[시군구읍면동리]$/.test(q);
  if (hasHangul && !hasAdminSuffix && q.length >= 2 && q.length <= 5) {
    // Open-Meteo stores many Korean municipalities with administrative suffixes (e.g., 밀양시, 김해시)
    queries.push(`${q}시`, `${q}군`, `${q}구`);
  }
  return queries;
}

function formatRemoteRegion(r: any): string | undefined {
  const admin1 = r.admin1 ? String(r.admin1).trim() : '';
  const admin2 = r.admin2 ? String(r.admin2).trim() : '';
  const name = String(r.name || '').trim();
  const parts: string[] = [];
  if (admin1) parts.push(admin1);
  if (admin2 && admin2 !== admin1 && admin2 !== name) parts.push(admin2);
  return parts.length > 0 ? parts.join(' ') : undefined;
}

function scoreRemoteResult(r: any, q: string): number {
  let score = 0;
  const name = String(r.name || '').trim();
  const nameLower = name.toLowerCase();
  const qLower = q.toLowerCase();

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
  return score;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({error: 'Method Not Allowed'});
    return;
  }

  const q = (getQueryParam(req, 'q') || '').trim();
  if (!q) {
    res.status(200).json({results: KOREAN_CITIES.slice(0, 8)});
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
    const queries = buildSearchQueries(q);
    const payloads = await Promise.all(
      queries.map((term) =>
        fetchJsonWithTimeout(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=6&language=ko&format=json`,
          5000,
        ).catch(() => null),
      ),
    );

    const ranked: RankedCity[] = [];
    for (const data of payloads) {
      if (!Array.isArray(data?.results)) continue;
      for (const r of data.results) {
        ranked.push({
          city: {
            id: `om-${r.id ?? `${r.latitude}-${r.longitude}`}`,
            name: String(r.name),
            region: formatRemoteRegion(r),
            country: r.country ? String(r.country) : '',
            lat: Number(r.latitude),
            lon: Number(r.longitude),
          },
          score: scoreRemoteResult(r, q),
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
    res.setHeader?.('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({results: merged.slice(0, 8)});
  } catch {
    res.status(200).json({results: localMatches.slice(0, 8)});
  }
}
