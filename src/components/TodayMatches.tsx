
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import { Clock, Calendar } from 'lucide-react';

const TodayMatches = () => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const { data: matches, isLoading } = useQuery({
    queryKey: ['today-matches'],
    queryFn: () => apiClient.get(api.public.getMatches()),
    refetchInterval: 5000, // Refresh every 5 seconds to show live updates
    staleTime: 0
  });

  console.log('=== TODAY MATCHES DEBUG ===');
  console.log('All matches from API:', matches);
  console.log('Today date:', today);
  console.log('Yesterday date:', yesterday);

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-600">Loading matches...</div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-600">No matches found in API response</div>
      </div>
    );
  }

  // Filter matches for today and yesterday - fixed filtering logic
  const todayMatches = matches.filter((match: any) => {
    const matchDate = new Date(match.match_date).toISOString().split('T')[0];
    console.log('Checking match:', match.match_id, 'Match date:', matchDate, 'Today:', today, 'Equals:', matchDate === today);
    return matchDate === today;
  });
  
  const yesterdayMatches = matches.filter((match: any) => {
    const matchDate = new Date(match.match_date).toISOString().split('T')[0];
    console.log('Checking match:', match.match_id, 'Match date:', matchDate, 'Yesterday:', yesterday, 'Equals:', matchDate === yesterday);
    return matchDate === yesterday;
  });

  // Also include any live matches regardless of date
  const liveMatches = matches.filter((match: any) => 
    match.status === 'uživo' || match.status === 'live'
  );

  console.log('Today matches:', todayMatches.length);
  console.log('Yesterday matches:', yesterdayMatches.length);
  console.log('Live matches:', liveMatches.length);

  // Combine all relevant matches
  const allRecentMatches = [...todayMatches, ...yesterdayMatches, ...liveMatches].filter((match, index, self) => 
    self.findIndex(m => m.match_id === match.match_id) === index // Remove duplicates
  );

  console.log('All recent matches after filtering:', allRecentMatches.length);

  if (allRecentMatches.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-600">No recent matches found</div>
        <div className="text-xs text-gray-400 mt-2">
          Checked {matches.length} total matches for today ({today}) and yesterday ({yesterday})
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Today's Matches + Live Matches */}
      {(todayMatches.length > 0 || liveMatches.length > 0) && (
        <div>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Today's Matches {liveMatches.length > 0 && <span className="text-red-500">• {liveMatches.length} Live</span>}
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...todayMatches, ...liveMatches].filter((match, index, self) => 
              self.findIndex(m => m.match_id === match.match_id) === index // Remove duplicates
            ).map((match: any) => (
              <MatchCard key={match.match_id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* Yesterday's Matches */}
      {yesterdayMatches.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Yesterday's Matches
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {yesterdayMatches.map((match: any) => (
              <MatchCard key={match.match_id} match={match} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MatchCard = ({ match }: { match: any }) => {
  const isLive = match.status === 'uživo' || match.status === 'live';
  const currentMinute = match.current_minute;
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 border">
      <div className="flex justify-between items-start mb-3">
        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
          {match.category_name || 'General'}
        </span>
        <div className="flex items-center gap-2">
          {isLive ? (
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-red-500 text-white rounded-full text-xs animate-pulse">
                LIVE
              </span>
              {currentMinute !== undefined && currentMinute !== null && currentMinute > 0 && (
                <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold animate-pulse flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {currentMinute}'
                </span>
              )}
            </div>
          ) : (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs capitalize">
              {match.status}
            </span>
          )}
        </div>
      </div>
      
      <div className="text-center mb-3">
        <h4 className="font-semibold text-lg leading-tight">
          {match.home_team_name || match.teams?.[0] || 'Team A'} vs {match.away_team_name || match.teams?.[1] || 'Team B'}
        </h4>
      </div>
      
      <div className="flex justify-center items-center gap-4 mb-3">
        <div className="text-2xl font-bold text-blue-600">
          {match.home_score !== null && match.home_score !== undefined ? match.home_score : (match.scores?.[0] || 0)}
        </div>
        <div className="text-lg font-bold text-gray-400">-</div>
        <div className="text-2xl font-bold text-red-600">
          {match.away_score !== null && match.away_score !== undefined ? match.away_score : (match.scores?.[1] || 0)}
        </div>
      </div>
      
      <div className="text-center text-sm text-gray-600 flex items-center justify-center gap-2">
        <Clock className="w-3 h-3" />
        <span>{match.match_time}</span>
        <span>•</span>
        <span>{new Date(match.match_date).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

export default TodayMatches;
