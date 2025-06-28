
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Trophy } from 'lucide-react';

interface MatchHeaderProps {
  matchDetails: any;
}

const MatchHeader: React.FC<MatchHeaderProps> = ({ matchDetails }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'završena': 
      case 'odigrano': 
        return 'bg-green-100 text-green-800';
      case 'u_tijeku': 
      case 'uživo': 
        return 'bg-red-100 text-red-800';
      case 'zakazana': 
        return 'bg-blue-100 text-blue-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'završena': 
      case 'odigrano': 
        return 'Završena';
      case 'u_tijeku': 
      case 'uživo': 
        return 'Uživo';
      case 'zakazana': 
        return 'Zakazana';
      default: 
        return status;
    }
  };

  // Check if penalties exist
  const hasPenalties = matchDetails.penalty_home !== null || matchDetails.penalty_away !== null;

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <div className="text-center space-y-4">
          {/* Date and Time */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{matchDetails.match_date}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{matchDetails.match_time}</span>
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              <span>{matchDetails.round_name}</span>
            </div>
          </div>

          {/* Teams and Score */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              {/* Home Team */}
              <div className="text-center sm:text-right">
                <h2 className="text-lg sm:text-xl font-bold text-gray-800 leading-tight break-words">
                  {matchDetails.home_team_name}
                </h2>
              </div>

              {/* Score */}
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-blue-600">
                  {matchDetails.home_score} : {matchDetails.away_score}
                </div>
                
                {/* Penalty Scores */}
                {hasPenalties && (
                  <div className="text-lg text-gray-600 mt-2">
                    ({matchDetails.penalty_home || 0}:{matchDetails.penalty_away || 0})
                  </div>
                )}
              </div>

              {/* Away Team */}
              <div className="text-center sm:text-left">
                <h2 className="text-lg sm:text-xl font-bold text-gray-800 leading-tight break-words">
                  {matchDetails.away_team_name}
                </h2>
              </div>
            </div>

            {/* Status */}
            <div className="flex justify-center">
              <Badge className={getStatusColor(matchDetails.status)}>
                {getStatusText(matchDetails.status)}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MatchHeader;
