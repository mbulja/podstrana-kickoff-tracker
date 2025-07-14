import React, { useState } from 'react';
import { Calendar, Clock, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import MatchDetails from './MatchDetails';

interface MatchesListProps {
  selectedDate: string;
}

const MatchesList = ({ selectedDate }: MatchesListProps) => {
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  const { data: matches = [], isLoading } = useQuery({
    queryKey: ['matches', selectedDate],
    queryFn: () => apiClient.get(api.public.getMatches(selectedDate)),
    enabled: !!selectedDate,
  });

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
    if (categoryName) return categoryName;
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

  const getTeamNames = (match: any) => {
    if (match.teams && Array.isArray(match.teams) && match.teams.length >= 2) {
      return {
        homeTeam: match.teams[0],
        awayTeam: match.teams[1]
      };
    }
    
    if (match.home_team_name && match.away_team_name) {
      return {
        homeTeam: match.home_team_name,
        awayTeam: match.away_team_name
      };
    }

    return {
      homeTeam: 'Tim A',
      awayTeam: 'Tim B'
    };
  };

  const getScores = (match: any) => {
    if (match.scores && Array.isArray(match.scores) && match.scores.length >= 2) {
      const homeScore = match.scores[0];
      const awayScore = match.scores[1];
      
      if (match.status === 'odigrano' || match.status === 'finished') {
        return {
          home: homeScore !== null && homeScore !== undefined ? homeScore : 0,
          away: awayScore !== null && awayScore !== undefined ? awayScore : 0
        };
      }
      
      return {
        home: homeScore !== null && homeScore !== undefined ? homeScore : '-',
        away: awayScore !== null && awayScore !== undefined ? awayScore : '-'
      };
    }
    
    const homeScore = match.home_score;
    const awayScore = match.away_score;
    
    if (match.status === 'odigrano' || match.status === 'finished') {
      return {
        home: homeScore !== null && homeScore !== undefined ? homeScore : 0,
        away: awayScore !== null && awayScore !== undefined ? awayScore : 0
      };
    }
    
    return {
      home: homeScore !== null && homeScore !== undefined ? homeScore : '-',
      away: awayScore !== null && awayScore !== undefined ? awayScore : '-'
    };
  };

  // Helper function to check if this is the specific Barbershop vs Rent A Roberts match
  const isSpecificMatch = (homeTeam: string, awayTeam: string) => {
    const normalizedHome = homeTeam.toUpperCase().trim();
    const normalizedAway = awayTeam.toUpperCase().trim();
    
    return (normalizedHome.includes('BARBERSHOP') && normalizedHome.includes('MEŠTAR') && 
            normalizedAway.includes('RENT') && normalizedAway.includes('ROBERTS')) ||
           (normalizedAway.includes('BARBERSHOP') && normalizedAway.includes('MEŠTAR') && 
            normalizedHome.includes('RENT') && normalizedHome.includes('ROBERTS'));
  };

  // Helper function to check if this is the SOMBRERO vs ALU I PVC DŽAJA match
  const isSombreroMatch = (homeTeam: string, awayTeam: string) => {
    const normalizedHome = homeTeam.toUpperCase().trim();
    const normalizedAway = awayTeam.toUpperCase().trim();
    
    return (normalizedHome.includes('SOMBRERO') && 
            normalizedAway.includes('ALU') && normalizedAway.includes('PVC') && normalizedAway.includes('DŽAJA')) ||
           (normalizedAway.includes('SOMBRERO') && 
            normalizedHome.includes('ALU') && normalizedHome.includes('PVC') && normalizedHome.includes('DŽAJA'));
  };

  // Helper function to check if this is the BARBERSHOP ALBA vs MULCI match
  const isBarbershopAlbaMatch = (homeTeam: string, awayTeam: string) => {
    const normalizedHome = homeTeam.toUpperCase().trim();
    const normalizedAway = awayTeam.toUpperCase().trim();
    
    return (normalizedHome.includes('BARBERSHOP') && normalizedHome.includes('ALBA') && 
            normalizedAway.includes('MULCI')) ||
           (normalizedAway.includes('BARBERSHOP') && normalizedAway.includes('ALBA') && 
            normalizedHome.includes('MULCI'));
  };

  const MatchCard = ({ match }: { match: any }) => {
    const { homeTeam, awayTeam } = getTeamNames(match);
    const { home: homeScore, away: awayScore } = getScores(match);
    const isLive = match.status === 'uživo' || match.status === 'live';
    
    // Check if this is the specific match we need to hardcode
    const isTargetMatch = isSpecificMatch(homeTeam, awayTeam);
    const isSombreroTargetMatch = isSombreroMatch(homeTeam, awayTeam);
    const isBarbershopAlbaTargetMatch = isBarbershopAlbaMatch(homeTeam, awayTeam);

    return (
      <div 
        className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-6 cursor-pointer transform hover:scale-105"
        onClick={() => {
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

        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <div className="min-h-[3rem] flex items-center justify-center mb-3">
              <h3 className="font-semibold text-gray-800 text-center">{homeTeam}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
              {homeScore}
            </div>
            {/* Display penalty score from database first, then hardcoded as fallback */}
            {match.penalty_home !== null && match.penalty_home !== undefined ? (
              <div className="text-sm text-gray-600 mt-1">
                ({match.penalty_home})
              </div>
            ) : (
              <>
                {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
                {isTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {homeTeam.toUpperCase().includes('BARBERSHOP') ? '(1)' : '(2)'}
                  </div>
                )}
                {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
                {isSombreroTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {homeTeam.toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                  </div>
                )}
                {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
                {isBarbershopAlbaTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {homeTeam.toUpperCase().includes('BARBERSHOP') && homeTeam.toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mx-6 text-gray-400 text-2xl font-light">
            VS
          </div>

          <div className="flex-1 text-center">
            <div className="min-h-[3rem] flex items-center justify-center mb-3">
              <h3 className="font-semibold text-gray-800 text-center">{awayTeam}</h3>
            </div>
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
              {awayScore}
            </div>
            {/* Display penalty score from database first, then hardcoded as fallback */}
            {match.penalty_away !== null && match.penalty_away !== undefined ? (
              <div className="text-sm text-gray-600 mt-1">
                ({match.penalty_away})
              </div>
            ) : (
              <>
                {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
                {isTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {awayTeam.toUpperCase().includes('BARBERSHOP') ? '(1)' : '(2)'}
                  </div>
                )}
                {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
                {isSombreroTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {awayTeam.toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                  </div>
                )}
                {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
                {isBarbershopAlbaTargetMatch && (
                  <div className="text-sm text-gray-600 mt-1">
                    {awayTeam.toUpperCase().includes('BARBERSHOP') && awayTeam.toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                  </div>
                )}
              </>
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

  if (isLoading) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="text-lg">Učitavam utakmice...</div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p className="text-lg">Nema utakmica za odabrani datum</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match) => (
          <MatchCard key={match.match_id} match={match} />
        ))}
      </div>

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

export default MatchesList;
