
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

const MatchHeader: React.FC<MatchHeaderProps> = ({ matchDetails }) => {
  const isLive = matchDetails.status === 'uživo' || matchDetails.status === 'live';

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
        {matchDetails.home_team_name || matchDetails.teams?.[0] || 'Team A'} vs {matchDetails.away_team_name || matchDetails.teams?.[1] || 'Team B'}
      </h3>
      
      {/* Improved score layout with centered VS */}
      <div className="grid grid-cols-5 items-center gap-2 max-w-md mx-auto">
        {/* Home Team Score */}
        <div className="text-center">
          <div className="text-2xl sm:text-4xl font-bold text-blue-600">
            {matchDetails.home_score !== null && matchDetails.home_score !== undefined ? matchDetails.home_score : (matchDetails.scores?.[0] || 0)}
          </div>
        </div>
        
        {/* Separator line */}
        <div className="flex justify-center">
          <div className="w-8 h-0.5 bg-gray-300"></div>
        </div>
        
        {/* VS centered */}
        <div className="text-center">
          <div className="text-lg sm:text-2xl font-bold text-gray-400">VS</div>
        </div>
        
        {/* Separator line */}
        <div className="flex justify-center">
          <div className="w-8 h-0.5 bg-gray-300"></div>
        </div>
        
        {/* Away Team Score */}
        <div className="text-center">
          <div className="text-2xl sm:text-4xl font-bold text-red-600">
            {matchDetails.away_score !== null && matchDetails.away_score !== undefined ? matchDetails.away_score : (matchDetails.scores?.[1] || 0)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchHeader;
