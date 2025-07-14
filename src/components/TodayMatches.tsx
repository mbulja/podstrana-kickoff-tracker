
import React, { useState } from 'react';
import { Calendar, Clock, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import MatchDetails from './MatchDetails';

const TodayMatches = () => {
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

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
    
    console.log('🇭🇷 Croatian today:', croatianToday);
    console.log('🇭🇷 Croatian yesterday:', croatianYesterday);
    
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
    console.log('Match data:', match); // Debug log
    const { homeTeam, awayTeam } = getTeamNames(match);
    const { home: homeScore, away: awayScore } = getScores(match);
    const isLive = match.status === 'uživo' || match.status === 'live';
    
    return (
      <div 
        className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-4 sm:p-6 cursor-pointer transform hover:scale-105 ${
          isLive ? 'ring-2 ring-red-500 ring-opacity-50' : ''
        }`}
        onClick={() => {
          console.log('Opening match details for match ID:', match.match_id);
          setSelectedMatchId(match.match_id);
          setIsMatchDetailsOpen(true);
        }}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-2 flex-wrap">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(match.category_id)}`}>
              {getCategoryName(match.category_id, match.category_name)}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
              {getStatusDisplay(match.status)}
            </span>
          </div>
          <div className="flex items-center text-gray-500 text-sm">
            <Clock className="w-4 h-4 mr-1" />
            {match.match_time || new Date(match.match_date).toLocaleTimeString('hr-HR', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            })}
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="flex-1 text-center max-w-[120px] mx-auto">
            <div className="min-h-[3rem] flex items-center justify-center mb-3">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-tight text-center">
                {homeTeam}
              </h3>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl mx-auto">
              {homeScore}
            </div>
            {/* Display penalty score if available */}
            {match.penalty_home !== null && match.penalty_home !== undefined && (
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                ({match.penalty_home})
              </div>
            )}
          </div>

          <div className="mx-4 sm:mx-6 text-gray-400 text-xl sm:text-2xl font-light flex items-center justify-center">
            VS
          </div>

          <div className="flex-1 text-center max-w-[120px] mx-auto">
            <div className="min-h-[3rem] flex items-center justify-center mb-3">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-tight text-center">
                {awayTeam}
              </h3>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl mx-auto">
              {awayScore}
            </div>
            {/* Display penalty score if available */}
            {match.penalty_away !== null && match.penalty_away !== undefined && (
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                ({match.penalty_away})
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(match.match_date).toLocaleDateString('hr-HR')}</span>
            </div>
            <div className="font-medium">
              {match.round_name || 'Runda TBD'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const isLoading = todayLoading || yesterdayLoading;

  if (isLoading) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="text-lg">Učitavam utakmice...</div>
      </div>
    );
  }

  console.log('Today matches:', todayMatches); // Debug log
  console.log('Yesterday matches:', yesterdayMatches); // Debug log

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
          <p className="text-lg">Nema zakazanih utakmica za danas ili jučer</p>
        </div>
      )}

      {/* Match Details Modal */}
      <MatchDetails 
        matchId={selectedMatchId}
        isOpen={isMatchDetailsOpen}
        onClose={() => {
          setIsMatchDetailsOpen(false);
          setSelectedMatchId(null);
        }}
      />
    </div>
  );
};

export default TodayMatches;
