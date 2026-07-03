import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Calendar, User, Trophy, Target, Users, Instagram } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { api, apiClient, getNewsImageUrl } from '@/lib/api';
import { linkify } from '@/lib/utils';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';

const NewsDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedYear } = useTournamentSeason();

  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: () => apiClient.get(api.public.getNews()),
    staleTime: 5 * 60 * 1000,
  });

  const news = (newsItems as any[]).find(
    (item) => String(item.id) === id || String(item.news_id) === id
  );

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-3xl">
          <div className="space-y-4 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-80 bg-gray-200 rounded-2xl" />
            <div className="h-6 bg-gray-200 rounded w-2/3" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="space-y-2">
              {[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-gray-200 rounded" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
          <p className="text-gray-500 text-lg">Vijest nije pronađena.</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 text-blue-600 hover:underline flex items-center gap-1 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" /> Natrag
          </button>
        </div>
      </div>
    );
  }

  const excerpt = (news.content ?? '').replace(/<[^>]*>/g, '').slice(0, 155);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{news.title} | Malonogometni turnir Podstrana</title>
        <meta name="description" content={excerpt} />
        <meta property="og:title" content={news.title} />
        <meta property="og:description" content={excerpt} />
        {news.image && <meta property="og:image" content={getNewsImageUrl(news.image)} />}
        <link rel="canonical" href={`https://malonogometniturnirpodstrana.hr/news/${id}`} />
      </Helmet>
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Natrag na vijesti
        </button>

        {/* Hero image */}
        <div className="relative w-full h-56 sm:h-72 md:h-96 rounded-2xl overflow-hidden mb-8 shadow-lg">
          <img
            src={getNewsImageUrl(news.image)}
            alt={news.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* Category tag */}
        <div className="mb-4">
          <span
            className="inline-block text-xs font-bold uppercase tracking-widest text-slate-800 bg-[rgb(130,187,202)] px-4 py-1"
            style={{ clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)' }}
          >
            Vijest turnira
          </span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
          {news.title}
        </h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-200">
          {news.author && (
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4" />
              {news.author}
            </span>
          )}
          {news.date && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDate(news.date)}
            </span>
          )}
        </div>

        {/* Content */}
        <div
          className="text-gray-800 text-base sm:text-lg leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: linkify(news.content || '') }}
        />

        {news.description && news.description !== news.content && (
          <div className="mt-8 p-5 bg-blue-50 rounded-xl border border-blue-100">
            <div
              className="text-gray-700 whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: linkify(news.description) }}
            />
          </div>
        )}
      </div>

      {/* ── Istražite turnir ── */}
      <section className="py-10 sm:py-16 bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800 text-white relative overflow-hidden">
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

export default NewsDetailPage;
