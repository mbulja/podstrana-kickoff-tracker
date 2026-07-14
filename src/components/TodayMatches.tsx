
import React from 'react';
import { Calendar, Clock, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiClient } from '../lib/api';
import { useLiveMatchesSocket } from '@/hooks/useLiveMatchesSocket';

const TodayMatches = () => {
  useLiveMatchesSocket();
  const navigate = useNavigate();

  // Get today's and yesterday's dates in Croatian timezone
  const getCroatianDates = () => {
    const now = new Date();
    
    // Get Croatian date
    const croatianToday = new Date().toLocaleDateString('en-CA', { 
      timeZone: 'Europe/Zagreb' // This returns YYYY-MM-DD format
    });
    
    // Get yesterday in Croatian timezone
    const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const croatianYesterday = yesterdayDate.toLocaleDateString('en-CA', {
      timeZone: 'Europe/Zagreb'
    });
    
    return { today: croatianToday, yesterday: croatianYesterday };
  };

  const { today, yesterday } = getCroatianDates();

  // Fetch today's matches with optimized caching
  const { data: todayMatches = [], isLoading: todayLoading } = useQuery({
    queryKey: ['matches', 'today', today],
    queryFn: () => apiClient.get(api.public.getMatches(today)),
    staleTime: 30 * 1000, // 30 seconds for live matches
    gcTime: 2 * 60 * 1000, // 2 minutes cache
    refetchInterval: 60 * 1000, // Refetch every minute for live updates
  });

  // Fetch yesterday's matches with longer caching (results don't change)
  const { data: yesterdayMatches = [], isLoading: yesterdayLoading } = useQuery({
    queryKey: ['matches', 'yesterday', yesterday],
    queryFn: () => apiClient.get(api.public.getMatches(yesterday)),
    staleTime: 5 * 60 * 1000, // 5 minutes for finished matches
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });

  // Sort matches to prioritize live matches first
  const sortMatchesByPriority = (matches: any[]) => {
    return [...matches].sort((a, b) => {
      const aIsLive = a.status === 'uživo' || a.status === 'live';
      const bIsLive = b.status === 'uživo' || b.status === 'live';
      
      // If one is live and other is not, prioritize live
      if (aIsLive && !bIsLive) return -1;
      if (!aIsLive && bIsLive) return 1;
      
      // If both are live or both are not live, maintain original order
      return 0;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': 
      case 'uživo': 
        return 'bg-red-500 text-white animate-pulse';
      case 'finished': 
      case 'odigrano': 
        return 'bg-green-500 text-white';
      case 'scheduled': 
      case 'zakazana': 
        return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getCategoryColor = (categoryId: number | null) => {
    if (!categoryId) return 'bg-gray-100 text-gray-800';
    switch (categoryId) {
      case 1: return 'bg-blue-100 text-blue-800';
      case 2: return 'bg-green-100 text-green-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryName = (categoryId: number | null, categoryName: string | null) => {
    // First try to use the category name from API if available
    if (categoryName) return categoryName;
    
    // Fallback to mapping based on category_id
    if (!categoryId) return 'Općenito';
    switch (categoryId) {
      case 1: return 'Seniori';
      case 2: return 'Veterani';
      case 3: return 'Domobranski Veterani';
      default: return 'Općenito';
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'uživo': return 'UŽIVO';
      case 'odigrano': return 'ZAVRŠENO';
      case 'zakazana': return 'ZAKAZANO';
      default: return status?.toUpperCase() || 'NEPOZNATO';
    }
  };

  // Helper function to get team names from the API response
  const getTeamNames = (match: any) => {
    // If individual team name fields exist (preferred - shows home/away order)
    if (match.home_team_name && match.away_team_name) {
      return {
        homeTeam: match.home_team_name,
        awayTeam: match.away_team_name
      };
    }
    
    // Fallback to teams array - assume first is home, second is away
    if (match.teams && Array.isArray(match.teams) && match.teams.length >= 2) {
      return {
        homeTeam: match.teams[0],
        awayTeam: match.teams[1]
      };
    }

    // Final fallback
    return {
      homeTeam: 'Domaći tim',
      awayTeam: 'Gostujući tim'
    };
  };

  // Updated helper function to get scores from the scores array
  const getScores = (match: any) => {
    // Check if scores array exists and has values
    if (match.scores && Array.isArray(match.scores) && match.scores.length >= 2) {
      const homeScore = match.scores[0];
      const awayScore = match.scores[1];
      
      // For finished matches, show actual scores (including 0)
      if (match.status === 'odigrano' || match.status === 'finished') {
        return {
          home: homeScore !== null && homeScore !== undefined ? homeScore : 0,
          away: awayScore !== null && awayScore !== undefined ? awayScore : 0
        };
      }
      
      // For scheduled/live matches without scores, show dash
      return {
        home: homeScore !== null && homeScore !== undefined ? homeScore : '-',
        away: awayScore !== null && awayScore !== undefined ? awayScore : '-'
      };
    }
    
    // Fallback to legacy home_score/away_score fields if scores array doesn't exist
    const homeScore = match.home_score;
    const awayScore = match.away_score;
    
    // For finished matches, show actual scores (including 0)
    if (match.status === 'odigrano' || match.status === 'finished') {
      return {
        home: homeScore !== null && homeScore !== undefined ? homeScore : 0,
        away: awayScore !== null && awayScore !== undefined ? awayScore : 0
      };
    }
    
    // For scheduled/live matches without scores, show dash
    return {
      home: homeScore !== null && homeScore !== undefined ? homeScore : '-',
      away: awayScore !== null && awayScore !== undefined ? awayScore : '-'
    };
  };

  const MatchCard = ({ match }: { match: any }) => {
    const { homeTeam, awayTeam } = getTeamNames(match);
    const { home: homeScore, away: awayScore } = getScores(match);
    const isLive = match.status === 'uživo' || match.status === 'live';
    const isFinished = match.status === 'odigrano' || match.status === 'finished';
    const showScore = isLive || isFinished;
    const homeTeamId = match.team_ids?.[0] ?? null;
    const awayTeamId = match.team_ids?.[1] ?? null;

    const handleTeamClick = (e: React.MouseEvent, teamId: number | null) => {
      if (!teamId) return;
      e.stopPropagation();
      navigate(`/teams/${teamId}`);
    };

    return (
      <div
        className={`rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-2 ${
          isLive
            ? 'border-red-400 shadow-md shadow-red-100'
            : 'border-slate-200 hover:border-[rgb(130,187,202)]'
        }`}
        onClick={() => navigate(`/matches/${match.match_id}`)}
      >
        {/* ── Header bar ── */}
        <div className={`px-4 py-2.5 flex justify-between items-center ${isLive ? 'bg-red-500' : 'bg-slate-800'}`}>
          <span className="text-white/90 text-xs font-bold uppercase tracking-wider truncate max-w-[60%]">
            {getCategoryName(match.category_id, match.category_name)}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {isLive && (
              <span className="flex items-center gap-1.5 text-white text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                UŽIVO
              </span>
            )}
            {isFinished && (
              <span className="text-white/70 text-[11px] font-semibold">ZAVRŠENO</span>
            )}
            {!isLive && !isFinished && match.match_time && match.match_time.slice(0, 5) !== '00:00' && (
              <span className="flex items-center gap-1 text-white/70 text-[11px] font-medium">
                <Clock className="w-3 h-3" />
                {match.match_time.slice(0, 5)}
              </span>
            )}
          </div>
        </div>

        {/* ── Main content ── */}
        <div className="bg-white px-4 sm:px-5 py-4 sm:py-5">
          {showScore ? (
            <div className="flex items-center gap-2">
              <p
                className={`flex-1 text-right font-semibold text-slate-800 text-sm leading-tight line-clamp-2 ${homeTeamId ? 'hover:text-[rgb(130,187,202)] hover:underline cursor-pointer transition-colors' : ''}`}
                onClick={(e) => handleTeamClick(e, homeTeamId)}
              >{homeTeam}</p>
              <div className="shrink-0 flex items-baseline gap-1.5 px-3 py-1 rounded-xl bg-slate-900">
                <span className="text-2xl sm:text-3xl font-black text-white tabular-nums">{homeScore}</span>
                <span className="text-slate-400 font-light text-lg">–</span>
                <span className="text-2xl sm:text-3xl font-black text-white tabular-nums">{awayScore}</span>
              </div>
              <p
                className={`flex-1 text-left font-semibold text-slate-800 text-sm leading-tight line-clamp-2 ${awayTeamId ? 'hover:text-[rgb(130,187,202)] hover:underline cursor-pointer transition-colors' : ''}`}
                onClick={(e) => handleTeamClick(e, awayTeamId)}
              >{awayTeam}</p>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <p
                className={`flex-1 text-right font-semibold text-slate-800 text-sm leading-tight ${homeTeamId ? 'hover:text-[rgb(130,187,202)] hover:underline cursor-pointer transition-colors' : ''}`}
                onClick={(e) => handleTeamClick(e, homeTeamId)}
              >{homeTeam}</p>
              <div className="shrink-0 px-3 py-1 rounded-lg border border-slate-200 text-slate-400 text-xs font-bold tracking-widest">
                VS
              </div>
              <p
                className={`flex-1 text-left font-semibold text-slate-800 text-sm leading-tight ${awayTeamId ? 'hover:text-[rgb(130,187,202)] hover:underline cursor-pointer transition-colors' : ''}`}
                onClick={(e) => handleTeamClick(e, awayTeamId)}
              >{awayTeam}</p>
            </div>
          )}

          {/* Penalty scores */}
          {showScore && match.penalty_home !== null && match.penalty_home !== undefined && (
            <p className="text-center text-xs text-slate-400 mt-2">
              Penali: {match.penalty_home} – {match.penalty_away}
            </p>
          )}

          {/* Scorers */}
          {showScore && match.scorers && match.scorers.length > 0 && (() => {
            const homeId = match.team_ids?.[0];
            const awayId = match.team_ids?.[1];
            // For own goals, team_id is the team that committed it — the goal benefits the opponent
            const effectiveId = (s: any) =>
              s.is_own_goal
                ? (s.team_id === homeId ? awayId : homeId)
                : s.team_id;
            const homeGoals = match.scorers.filter((s: any) => effectiveId(s) === homeId);
            const awayGoals = match.scorers.filter((s: any) => effectiveId(s) === awayId);
            if (!homeGoals.length && !awayGoals.length) return null;
            return (
              <div className="flex gap-2 mt-3 text-[11px] text-slate-500">
                <div className="flex-1 text-right space-y-0.5">
                  {homeGoals.map((g: any, i: number) => (
                    <p key={i} className="truncate">{g.player_name} {g.minute}'</p>
                  ))}
                </div>
                <div className="w-px bg-slate-200 shrink-0" />
                <div className="flex-1 text-left space-y-0.5">
                  {awayGoals.map((g: any, i: number) => (
                    <p key={i} className="truncate">{g.player_name} {g.minute}'</p>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── Footer ── */}
        <div className="bg-slate-50 border-t border-slate-100 px-4 sm:px-5 py-2.5 flex justify-between items-center">
          {match.match_date && new Date(match.match_date).getTime() > 0 ? (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(match.match_date).toLocaleDateString('hr-HR')}
            </span>
          ) : <span />}
          {match.round_name && (
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(130,187,202,0.15)', color: 'rgb(80,140,160)' }}
            >
              {match.round_name}
            </span>
          )}
        </div>
      </div>
    );
  };

  const isLoading = todayLoading || yesterdayLoading;

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden border-2 border-slate-200 animate-pulse">
            <div className="h-10 bg-slate-200" />
            <div className="bg-white px-5 py-5">
              <div className="flex items-center gap-3">
                <div className="h-4 bg-slate-200 rounded flex-1" />
                <div className="h-8 w-16 bg-slate-200 rounded-xl" />
                <div className="h-4 bg-slate-200 rounded flex-1" />
              </div>
            </div>
            <div className="h-9 bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  // Sort matches to prioritize live matches
  const sortedTodayMatches = sortMatchesByPriority(todayMatches);
  const sortedYesterdayMatches = sortMatchesByPriority(yesterdayMatches);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Today's Matches */}
      {sortedTodayMatches.length > 0 && (
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Današnje utakmice
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedTodayMatches.map((match) => (
              <MatchCard key={match.match_id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* Yesterday's Results */}
      {sortedYesterdayMatches.length > 0 && (
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-green-600" />
            Jučerašnji rezultati
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedYesterdayMatches.map((match) => (
              <MatchCard key={match.match_id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* No matches message */}
      {todayMatches.length === 0 && yesterdayMatches.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">Nema nedavnih utakmica</p>
        </div>
      )}

    </div>
  );
};

export default TodayMatches;
