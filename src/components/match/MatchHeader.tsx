
import React from 'react';
import { Clock } from 'lucide-react';

interface MatchHeaderProps {
  matchDetails: any;
}

// Helper function to format date in Croatian format (dd/mm/yyyy)
const formatCroatianDate = (dateString: string) => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return dateString; // Return original string if invalid
    }
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString; // Return original string if error
  }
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

const MatchHeader: React.FC<MatchHeaderProps> = ({ matchDetails }) => {
  const isLive = matchDetails.status === 'uživo' || matchDetails.status === 'live';
  
  // Use consistent team order - home_team_name and away_team_name first, then teams array
  const homeTeamName = matchDetails.home_team_name || matchDetails.teams?.[0] || 'Team A';
  const awayTeamName = matchDetails.away_team_name || matchDetails.teams?.[1] || 'Team B';
  
  // Check if this is one of the specific matches we need to hardcode
  const isTargetMatch = isSpecificMatch(homeTeamName, awayTeamName);
  const isSombreroTargetMatch = isSombreroMatch(homeTeamName, awayTeamName);
  const isBarbershopAlbaTargetMatch = isBarbershopAlbaMatch(homeTeamName, awayTeamName);

  return (
    <div className="bg-gradient-to-r from-blue-50 via-gray-50 to-red-50 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-2 gap-2 sm:gap-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 sm:px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs sm:text-sm">
            {matchDetails.category_name || 'General Category'}
          </span>
          <span className={`capitalize px-2 sm:px-3 py-1 rounded-full text-xs ${
            isLive ? 'bg-red-500 text-white animate-pulse' : 'bg-green-100 text-green-700'
          }`}>
            {isLive ? 'UŽIVO' : matchDetails.status}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
            {matchDetails.match_time}
          </span>
          <span>{formatCroatianDate(matchDetails.match_date)}</span>
        </div>
      </div>
      
      <h3 className="text-lg sm:text-2xl font-bold text-center mb-3 sm:mb-4 leading-tight">
        {homeTeamName} vs {awayTeamName}
      </h3>
      
      <div className="flex justify-center items-center gap-4 sm:gap-8">
        <div className="text-center">
          <div className="text-2xl sm:text-4xl font-bold text-blue-600">
            {matchDetails.home_score !== null && matchDetails.home_score !== undefined ? matchDetails.home_score : (matchDetails.scores?.[0] || 0)}
          </div>
          {/* Display penalty score from database first, then hardcoded as fallback */}
          {matchDetails.penalty_home !== null && matchDetails.penalty_home !== undefined ? (
            <div className="text-sm text-gray-600 mt-1">
              ({matchDetails.penalty_home})
            </div>
          ) : (
            <>
              {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
              {isTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {homeTeamName.toUpperCase().includes('RENT') && homeTeamName.toUpperCase().includes('ROBERTS') ? '(1)' : 
                   homeTeamName.toUpperCase().includes('BARBERSHOP') && homeTeamName.toUpperCase().includes('MEŠTAR') ? '(2)' : ''}
                </div>
              )}
              {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
              {isSombreroTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {homeTeamName.toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                </div>
              )}
              {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
              {isBarbershopAlbaTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {homeTeamName.toUpperCase().includes('BARBERSHOP') && homeTeamName.toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                </div>
              )}
            </>
          )}
        </div>
        <div className="text-lg sm:text-2xl font-bold text-gray-400">-</div>
        <div className="text-center">
          <div className="text-2xl sm:text-4xl font-bold text-red-600">
            {matchDetails.away_score !== null && matchDetails.away_score !== undefined ? matchDetails.away_score : (matchDetails.scores?.[1] || 0)}
          </div>
          {/* Display penalty score from database first, then hardcoded as fallback */}
          {matchDetails.penalty_away !== null && matchDetails.penalty_away !== undefined ? (
            <div className="text-sm text-gray-600 mt-1">
              ({matchDetails.penalty_away})
            </div>
          ) : (
            <>
              {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
              {isTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {awayTeamName.toUpperCase().includes('RENT') && awayTeamName.toUpperCase().includes('ROBERTS') ? '(1)' : 
                   awayTeamName.toUpperCase().includes('BARBERSHOP') && awayTeamName.toUpperCase().includes('MEŠTAR') ? '(2)' : ''}
                </div>
              )}
              {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
              {isSombreroTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {awayTeamName.toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                </div>
              )}
              {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
              {isBarbershopAlbaTargetMatch && (
                <div className="text-sm text-gray-600 mt-1">
                  {awayTeamName.toUpperCase().includes('BARBERSHOP') && awayTeamName.toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchHeader;
