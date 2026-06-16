import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, User, ChevronRight, Newspaper, Instagram, Trophy, Target, Users } from 'lucide-react';
import Navigation from '@/components/Navigation';
import SeasonSelector from '@/components/SeasonSelector';
import { api, apiClient, getNewsImageUrl } from '@/lib/api';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';

const NewsPage = () => {
  const { selectedYear } = useTournamentSeason();
  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['news', selectedYear],
    queryFn: () => apiClient.get(api.public.getNews(selectedYear)),
    staleTime: 5 * 60 * 1000,
  });

  const getNewsId = (item: any) => item.id ?? item.news_id;

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('hr-HR', {
      day: '2-digit', month: 'long', year: 'numeric',
    });
  };

  // newest first (API already returns DESC, but sort just in case)
  const sorted = [...(newsItems as any[])].sort((a, b) => {
    return new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime();
  });

  const [featured, ...rest] = sorted;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-10">
          <Newspaper className="w-10 h-10 mx-auto text-blue-600 mb-3" />
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-3">Vijesti turnira</h1>
          <SeasonSelector />
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Newspaper className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p>Nema dostupnih vijesti.</p>
          </div>
        ) : (
          <>
            {/* Featured — first/newest article, full width */}
            {featured && (
              <Link
                to={`/news/${getNewsId(featured)}`}
                className="group block mb-8 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 bg-white"
              >
                <div className="md:flex">
                  <div className="relative md:w-1/2 h-56 sm:h-72 md:h-80 shrink-0 overflow-hidden">
                    <img
                      src={getNewsImageUrl(featured.image)}
                      alt={featured.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 hidden md:block" />
                    <span
                      className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-widest text-white bg-red-600 px-3 py-1"
                      style={{ clipPath: 'polygon(7px 0%, 100% 0%, calc(100% - 7px) 100%, 0% 100%)' }}
                    >
                      Najnovije
                    </span>
                  </div>
                  <div className="p-6 md:p-8 flex flex-col justify-center">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-3 group-hover:text-blue-600 transition-colors">
                      {featured.title}
                    </h2>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-4">
                      {featured.author && (
                        <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{featured.author}</span>
                      )}
                      {featured.date && (
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(featured.date)}</span>
                      )}
                    </div>
                    <p className="text-gray-600 leading-relaxed line-clamp-3 mb-5">
                      {featured.content}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 group-hover:gap-3 transition-all">
                      Čitaj vijest <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Rest — 3-column grid */}
            {rest.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((item) => (
                  <Link
                    key={getNewsId(item)}
                    to={`/news/${getNewsId(item)}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden shrink-0">
                      <img
                        src={getNewsImageUrl(item.image)}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-bold text-gray-900 leading-tight mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-400 mb-3">
                        {item.author && (
                          <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.author}</span>
                        )}
                        {item.date && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(item.date)}</span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed flex-1">
                        {item.content}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 mt-4 group-hover:gap-2 transition-all">
                        Čitaj više <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Istražite turnir ── */}
      <section className="py-10 sm:py-16 bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800 text-white relative overflow-hidden mt-8">
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 drop-shadow-lg">Istražite turnir</h2>
            <div className="w-24 h-1 bg-white/50 mx-auto rounded-full shadow-sm" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {[
              { to: '/bracket', icon: Trophy, label: 'Kostur', desc: 'Pogledajte potpunu strukturu turnira' },
              { to: '/top-scorers', icon: Target, label: 'Strijelci', desc: 'Pogledajte koji igrači predvode po golovima' },
              { to: '/teams', icon: Users, label: 'Ekipe', desc: 'Pregledajte sve registrirane timove' },
              { to: '/matches', icon: Calendar, label: 'Utakmice', desc: 'Pratite raspored i rezultate' },
            ].map(({ to, icon: Icon, label, desc }) => (
              <Link
                key={to}
                to={to}
                className="group bg-white/15 backdrop-blur-md rounded-2xl p-4 sm:p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20"
              >
                <div className="bg-white/20 rounded-2xl p-3 sm:p-4 w-fit mx-auto mb-3 sm:mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                  <Icon className="w-8 h-8 sm:w-12 sm:h-12 mx-auto drop-shadow-md" />
                </div>
                <h3 className="text-sm sm:text-xl font-bold mb-1 sm:mb-3 drop-shadow-md">{label}</h3>
                <p className="text-xs sm:text-sm drop-shadow-sm hidden sm:block">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4 drop-shadow-md">Podstrana {selectedYear ?? ''}</h3>
            <p className="text-gray-300 mb-6 drop-shadow-sm">Spajamo zajednicu kroz nogomet</p>
            <div className="flex justify-center gap-6 mb-8">
              <a href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#" target="_blank" rel="noopener noreferrer"
                className="group bg-blue-600 hover:bg-blue-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl">
                <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/malonogometni_turnir_podstrana/" target="_blank" rel="noopener noreferrer"
                className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl">
                <Instagram className="w-6 h-6 group-hover:drop-shadow-md" />
              </a>
              <a href="https://www.tiktok.com/@malonogometni.tur" target="_blank" rel="noopener noreferrer"
                className="group bg-slate-800 hover:bg-slate-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl">
                <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                </svg>
              </a>
            </div>
            <div className="text-sm text-gray-400 border-t border-gray-600 pt-6">
              <p>&copy; {selectedYear ?? 2025} Malonogometni Turnir Podstrana. Sva prava pridržana.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default NewsPage;
