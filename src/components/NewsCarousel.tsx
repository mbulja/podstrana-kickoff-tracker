import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api, apiClient, getNewsImageUrl } from '@/lib/api';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const DURATION = 5000;
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';

const NewsCarousel = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const pausedRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const { tournaments } = useTournamentSeason();
  const activeYear = tournaments.find(t => t.status === 'active')?.year ?? tournaments[0]?.year ?? null;

  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['news', activeYear],
    queryFn: () => apiClient.get(api.public.getNews(activeYear)),
    staleTime: 5 * 60 * 1000,
  });

  const items = (newsItems as any[]).filter(item => item.show_in_slideshow !== false);

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('hr-HR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  };

  const getNewsId = (item: any) => item.id ?? item.news_id;

  const goTo = (n: number) => {
    if (items.length === 0) return;
    setCurrent(((n % items.length) + items.length) % items.length);
  };

  // Autoplay — simple interval, no stale closure risk
  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => {
      if (!pausedRef.current) {
        setCurrent(prev => (prev + 1) % items.length);
      }
    }, DURATION);
    return () => clearInterval(id);
  }, [items.length]);

  // Progress bar — resets on every slide change.
  // items.length is included so the bar starts when data first arrives:
  // on initial mount current=0 but the ref is null (still loading); once
  // items load the length changes 0→N and this effect re-runs with a valid ref.
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;
    bar.style.width = '0%';
    const startTime = Date.now();
    const id = setInterval(() => {
      const pct = Math.min(((Date.now() - startTime) / DURATION) * 100, 100);
      if (progressBarRef.current) progressBarRef.current.style.width = `${pct}%`;
    }, 50);
    return () => clearInterval(id);
  }, [current, items.length]);

  if (isLoading) {
    return (
      <div
        className="relative w-full rounded-xl overflow-hidden bg-gray-200 animate-pulse"
        style={{ height: 'clamp(260px, 45vw, 520px)' }}
      >
        <div className="absolute bottom-8 left-8 right-8 space-y-3">
          <div className="h-3 bg-gray-300 rounded w-16" />
          <div className="h-8 bg-gray-300 rounded w-2/3" />
          <div className="h-3 bg-gray-300 rounded w-24" />
        </div>
      </div>
    );
  }

  if (newsItems.length === 0) {
    return (
      <div className="w-full h-56 sm:h-80 md:h-[420px] bg-gray-200 rounded-xl flex items-center justify-center">
        <p className="text-gray-500">Nema vijesti</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden sm:rounded-xl sm:shadow-2xl h-[340px] sm:h-[420px] lg:h-[600px]"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
    >
      {/* ── SLIDES ── */}
      {items.map((item, i) => {
        const isActive = i === current;
        return (
          <div
            key={getNewsId(item) ?? i}
            className="absolute inset-0 bg-gray-900"
            style={{
              opacity: isActive ? 1 : 0,
              pointerEvents: isActive ? 'auto' : 'none',
              transition: 'opacity 0.8s ease',
              zIndex: isActive ? 1 : 0,
              cursor: isActive ? 'pointer' : 'default',
            }}
            onClick={() => isActive && navigate(`/news/${getNewsId(item)}`)}
          >
            {/* Ken Burns background */}
            <div
              className="absolute inset-0"
              style={{
                transform: isActive ? 'scale(1)' : 'scale(1.05)',
                transition: isActive ? 'transform 8s ease' : 'none',
              }}
            >
              <img
                src={getNewsImageUrl(item.image)}
                alt={item.title}
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
              />
            </div>

            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.25) 100%)',
              }}
            />

            {/* Content — bottom-left */}
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 md:p-10 z-10 overflow-hidden" style={{ maxHeight: '100%' }}>
              {/* Category tag */}
              <div className="mb-3">
                <span
                  className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-800 bg-[rgb(130,187,202)] px-3 py-1"
                  style={{ clipPath: 'polygon(7px 0%, 100% 0%, calc(100% - 7px) 100%, 0% 100%)' }}
                >
                  Vijest turnira
                </span>
              </div>

              {/* Title */}
              <h2
                className="font-black text-white leading-tight mb-2 drop-shadow-lg"
                style={{ fontSize: 'clamp(18px, 3.5vw, 52px)', lineHeight: 1.1 }}
              >
                {item.title}
              </h2>

              {/* Meta */}
              <p className="text-white/60 text-xs sm:text-sm mb-3">
                {item.author && <span>{item.author}</span>}
                {item.author && item.date && <span className="mx-2">·</span>}
                {item.date && <span>{formatDate(item.date)}</span>}
              </p>

              {/* Excerpt */}
              <p
                className="text-white/80 text-xs sm:text-sm leading-relaxed mb-4 max-w-2xl hidden sm:block"
                style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
              >
                {item.content}
              </p>

              {/* CTA */}
              <button
                className="inline-flex items-center gap-2 bg-white text-gray-900 text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-[rgb(130,187,202)] hover:text-slate-800 transition-colors duration-200 shadow-lg"
              >
                Čitaj više
                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        );
      })}

      {/* ── CONTROLS bottom-right ── */}
      <div className="absolute bottom-5 sm:bottom-8 md:bottom-10 right-5 sm:right-8 md:right-10 z-20 flex items-center gap-3">
        {/* Prev */}
        <button
          onClick={() => goTo(current - 1)}
          className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center border border-white/50 text-white hover:bg-white/20 transition-colors rounded"
          aria-label="Prethodna"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Dot indicators */}
        <div className="flex items-center gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Vijest ${i + 1}`}
              style={{
                width: i === current ? '36px' : '22px',
                height: '3px',
                backgroundColor: i === current ? 'rgb(130,187,202)' : 'rgba(255,255,255,0.45)',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                borderRadius: '2px',
                transition: 'width 0.3s ease, background-color 0.3s ease',
              }}
            />
          ))}
        </div>

        {/* Next */}
        <button
          onClick={() => goTo(current + 1)}
          className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center border border-white/50 text-white hover:bg-white/20 transition-colors rounded"
          aria-label="Sljedeća"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* ── PROGRESS BAR ── */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10 z-20">
        <div
          ref={progressBarRef}
          className="h-full bg-[rgb(130,187,202)]"
          style={{ width: '0%', transition: 'none' }}
        />
      </div>
    </div>
  );
};

export default NewsCarousel;
