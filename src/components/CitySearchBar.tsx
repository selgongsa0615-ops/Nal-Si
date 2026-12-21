import {MapPin, Search, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {CityLocation} from '../types/weather';

interface CitySearchBarProps {
  onSelectCity: (city: CityLocation) => void;
}

export function CitySearchBar({onSelectCity}: CitySearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('search failed');
        const data = await res.json();
        setResults(Array.isArray(data.results) ? data.results : []);
        setActiveIndex(-1);
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, query.trim() ? 180 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const selectItem = (city: CityLocation) => {
    onSelectCity(city);
    setQuery('');
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        selectItem(results[activeIndex]);
      } else if (results[0]) {
        selectItem(results[0]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" strokeWidth={1.75} />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="도시 검색 (예: 서울, 부산, 제주, 도쿄)"
          aria-label="도시 검색"
          className="w-full h-10 pl-10 pr-9 rounded-lg bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition-colors duration-150"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="검색어 지우기"
            className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg shadow-slate-900/5 overflow-hidden z-40"
        >
          {loading ? (
            <div className="px-4 py-3 text-xs text-slate-500">도시를 찾는 중...</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-xs text-slate-500">
              일치하는 도시가 없습니다. 다른 이름으로 검색해 보세요.
            </div>
          ) : (
            <ul className="py-1 max-h-72 overflow-y-auto">
              {!query.trim() && (
                <li className="px-4 pt-2 pb-1 text-[11px] font-medium text-slate-400">
                  주요 도시
                </li>
              )}
              {results.map((city, idx) => (
                <li key={city.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={idx === activeIndex}
                    onClick={() => selectItem(city)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-100 ${
                      idx === activeIndex ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" strokeWidth={1.75} />
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {city.name}
                      </span>
                    </span>
                    <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                      {[city.region && city.region !== city.name ? city.region : null, city.country]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
