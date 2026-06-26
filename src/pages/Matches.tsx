import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import SeasonSelector from '../components/SeasonSelector';
import { Calendar, Clock, Trophy, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';
import { useNavigate } from 'react-router-dom';

const TEAL = 'rgb(130,187,202)';

const Matches = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'odigrane' | 'nadolazece' | 'uzivo'>('odigrane');

  const { selectedYear } = useTournamentSeason();

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      const seniori = categories.find((cat: any) =>
        cat.name.toLowerCase().includes('seniori') || cat.name.toLowerCase().includes('senior')
      );
      setActiveCategory(((seniori || categories[0]) as any).category_id.toString());
    }
  }, [categories, activeCategory]);

  const { data: matchesData, isLoading: matchesLoading, error: matchesError } = useQuery({
    queryKey: ['matchesByCategory', activeCategory, selectedYear],
    queryFn: () => {
      const url = `${api.public.getMatchesByCategory(parseInt(activeCategory))}${selectedYear ? `?year=${selectedYear}` : ''}`;
      return apiClient.get(url);
    },
    enabled: !!activeCategory && !categoriesLoading && selectedYear !== null,
    staleTime: 2 * 60 * 1000,
  });

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    const d = new Date(dateString);
    if (isNaN(d.getTime()) || d.getTime() <= 0) return null;
    return d.toLocaleDateString('hr-HR', {
      weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return null;
    const t = timeString.slice(0, 5);
    if (t === '00:00') return null;
    return t;
  };

  // Flatten all matches from all rounds, keep round name
  const allMatches: any[] = matchesData?.rounds
    ? Object.entries(matchesData.rounds).flatMap(([roundName, matches]: [string, any]) =>
        matches.map((m: any) => ({ ...m, roundName }))
      )
    : [];

  const liveMatches    = allMatches.filter(m => m.status === 'uživo');
  const playedMatches  = allMatches.filter(m => m.status === 'odigrano' || m.status === 'završena');
  const upcomingMatches = allMatches.filter(m => m.status !== 'odigrano' && m.status !== 'završena' && m.status !== 'uživo');

  const homeTeam = (m: any) => m.home_team_name || m.teams?.[0] || 'TBD';
  const awayTeam = (m: any) => m.away_team_name || m.teams?.[1] || 'TBD';

  const PlayedCard = ({ match }: { match: any }) => {
    const s0 = parseInt(match.scores?.[0] ?? '0');
    const s1 = parseInt(match.scores?.[1] ?? '0');
    const homeWins = s0 > s1 || (s0 === s1 && match.penalty_home > match.penalty_away);
    const awayWins = s1 > s0 || (s0 === s1 && match.penalty_away > match.penalty_home);
    return (
      <div
        className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all cursor-pointer overflow-hidden"
        onClick={() => navigate(`/matches/${match.match_id}`)}
      >
        <div className="bg-gray-50 border-b border-gray-100 px-4 py-1.5 flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">{match.roundName}</span>
          <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">✓ Završeno</span>
        </div>

        <div className="px-4 py-4">
          {/* Home */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-semibold truncate flex-1 mr-3 ${homeWins ? 'text-green-700' : 'text-gray-600'}`}>
              {homeWins && <span className="text-green-500 mr-1">✓</span>}
              {homeTeam(match)}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <span className={`text-2xl font-black tabular-nums ${homeWins ? 'text-green-600' : 'text-gray-400'}`}>{s0}</span>
              {match.penalty_home !== null && match.penalty_home !== undefined && (
                <span className="text-xs font-bold text-blue-400">({match.penalty_home})</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 my-1">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-300">VS</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Away */}
          <div className="flex items-center justify-between mt-2">
            <span className={`text-sm font-semibold truncate flex-1 mr-3 ${awayWins ? 'text-green-700' : 'text-gray-600'}`}>
              {awayWins && <span className="text-green-500 mr-1">✓</span>}
              {awayTeam(match)}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <span className={`text-2xl font-black tabular-nums ${awayWins ? 'text-green-600' : 'text-gray-400'}`}>{s1}</span>
              {match.penalty_away !== null && match.penalty_away !== undefined && (
                <span className="text-xs font-bold text-blue-400">({match.penalty_away})</span>
              )}
            </div>
          </div>
        </div>

        {formatDate(match.match_date) && (
          <div className="px-4 pb-3 flex items-center gap-1.5 text-xs text-gray-400">
            <Calendar className="w-3 h-3" />
            {formatDate(match.match_date)}
            {formatTime(match.match_time) && <><span>·</span><Clock className="w-3 h-3" />{formatTime(match.match_time)}</>}
          </div>
        )}
      </div>
    );
  };

  const UpcomingCard = ({ match }: { match: any }) => (
    <div
      className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all cursor-pointer overflow-hidden"
      onClick={() => navigate(`/matches/${match.match_id}`)}
    >
      {/* Round tag */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-blue-500">{match.roundName}</span>
        <span className="text-xs font-semibold text-blue-500">Zakazano</span>
      </div>

      {/* Teams */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
          <span className="text-sm font-semibold text-gray-800 truncate">{homeTeam(match)}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-gray-300 shrink-0" />
          <span className="text-sm font-semibold text-gray-800 truncate">{awayTeam(match)}</span>
        </div>
      </div>

      {/* Date footer */}
      <div className="px-4 pb-3 flex items-center gap-1.5 text-xs text-gray-400">
        {formatDate(match.match_date) ? (
          <>
            <Calendar className="w-3 h-3" />
            {formatDate(match.match_date)}
            {formatTime(match.match_time) && <><span>·</span><Clock className="w-3 h-3" />{formatTime(match.match_time)}</>}
          </>
        ) : (
          <span className="italic">Datum nije određen</span>
        )}
      </div>
    </div>
  );

  const LiveCard = ({ match }: { match: any }) => (
    <div
      className="bg-white rounded-2xl shadow-md border-2 border-red-400 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
      onClick={() => navigate(`/matches/${match.match_id}`)}
    >
      <div className="bg-red-500 px-4 py-1.5 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-white animate-ping inline-block" />
        <span className="text-xs font-bold text-white">LIVE</span>
        {match.current_minute && <span className="text-xs text-red-100 ml-auto">{match.current_minute}'</span>}
      </div>

      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-gray-800 truncate flex-1 mr-3">{homeTeam(match)}</span>
          <span className="text-2xl font-black tabular-nums text-red-600">{match.scores?.[0] ?? 0}</span>
        </div>
        <div className="flex items-center gap-2 my-1">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs text-gray-300">VS</span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm font-bold text-gray-800 truncate flex-1 mr-3">{awayTeam(match)}</span>
          <span className="text-2xl font-black tabular-nums text-red-600">{match.scores?.[1] ?? 0}</span>
        </div>
      </div>
    </div>
  );

  const EmptyState = ({ message }: { message: string }) => (
    <div className="text-center py-20 text-gray-400">
      <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-200" />
      <p className="font-medium">{message}</p>
    </div>
  );

  if (categoriesLoading || !activeCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center py-32 text-gray-400">Učitavanje...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <Navigation />

      <div className="container mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-3">Utakmice turnira</h1>
          <SeasonSelector />
        </div>

        {/* Category tabs */}
        <div className="flex justify-center mb-8 sm:mb-10">
          <div className="bg-white border-2 border-slate-200 p-1 rounded-xl flex gap-1 shadow-sm">
            {(categories as any[]).map((cat: any) => {
              const isActive = activeCategory === cat.category_id.toString();
              return (
                <button
                  key={cat.category_id}
                  onClick={() => setActiveCategory(cat.category_id.toString())}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200"
                  style={isActive
                    ? { background: TEAL, color: '#fff', boxShadow: '0 2px 8px rgba(130,187,202,0.4)' }
                    : { color: '#64748b' }
                  }
                >
                  <Trophy className="w-4 h-4" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {matchesLoading ? (
          <div className="text-center py-20 text-gray-400">Učitavanje utakmica...</div>
        ) : matchesError ? (
          <div className="text-center py-20 text-red-500">Greška pri učitavanju. Provjeri je li backend pokrenut.</div>
        ) : (
          <>
            {/* Status tabs */}
            <div className="flex justify-center mb-8">
              <div className="bg-gray-100 p-1 rounded-xl flex flex-wrap justify-center gap-1">
                {([
                  { key: 'odigrane',   label: 'Odigrane',    count: playedMatches.length,  color: 'text-green-600' },
                  { key: 'nadolazece', label: 'Nadolazeće',  count: upcomingMatches.length, color: 'text-blue-600' },
                  { key: 'uzivo',      label: 'Uživo',       count: liveMatches.length,    color: 'text-red-600' },
                ] as const).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-1.5 px-3 sm:px-6 py-2 sm:py-2.5 rounded-lg font-medium text-sm transition-all ${
                      activeTab === tab.key
                        ? 'bg-white shadow-sm ' + tab.color
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {tab.key === 'uzivo' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />}
                    {tab.label}
                    {tab.count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                        activeTab === tab.key ? 'bg-gray-100' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            {activeTab === 'odigrane' && (
              playedMatches.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {playedMatches.map(m => <PlayedCard key={m.match_id} match={m} />)}
                </div>
              ) : (
                <EmptyState message="Još nema odigranih utakmica" />
              )
            )}
            {activeTab === 'nadolazece' && (
              upcomingMatches.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {upcomingMatches.map(m => <UpcomingCard key={m.match_id} match={m} />)}
                </div>
              ) : (
                <EmptyState message="Nema zakazanih nadolazećih utakmica" />
              )
            )}
            {activeTab === 'uzivo' && (
              liveMatches.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {liveMatches.map(m => <LiveCard key={m.match_id} match={m} />)}
                </div>
              ) : (
                <EmptyState message="Trenutno nema utakmica uživo" />
              )
            )}
          </>
        )}
      </div>

    </div>
  );
};

export default Matches;
