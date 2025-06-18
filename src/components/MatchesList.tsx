import React, { useState } from 'react';
import { Calendar, Clock, Users, Trophy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import MatchDetails from './MatchDetails';

const MatchesList = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Fetch all matches with longer cache (static data)
  const { data: allMatchesResponse = null, isLoading: allLoading, error: allError } = useQuery({
    queryKey: ['matches', 'all'],
    queryFn: () => apiClient.get(api.public.getMatches()),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes cache
  });

  // Fetch today's matches with shorter cache (dynamic data)
  const { data: todayMatchesResponse = null, isLoading: todayLoading, error: todayError } = useQuery({
    queryKey: ['matches', 'today'],
    queryFn: () => apiClient.get(api.public.getMatches()),
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes cache
    refetchInterval: 60 * 1000, // Refetch every minute for live updates
  });

  // Fetch yesterday's matches with longer cache (results don't change)
  const { data: yesterdayMatchesResponse = null, isLoading: yesterdayLoading, error: yesterdayError } = useQuery({
    queryKey: ['matches', 'yesterday'],
    queryFn: () => apiClient.get(api.public.getMatches()),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });

  const allMatches = allMatchesResponse?.data || [];
  const todayMatches = todayMatchesResponse?.data || [];
  const yesterdayMatches = yesterdayMatchesResponse?.data || [];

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

  const getCategoryColor = (categoryId: number) => {
    switch (categoryId) {
      case 1: return 'bg-blue-100 text-blue-800';
      case 2: return 'bg-green-100 text-green-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryName = (categoryId: number) => {
    switch (categoryId) {
      case 1: return 'Seniors';
      case 2: return 'Veterans';
      case 3: return 'War Veterans';
      default: return 'Unknown';
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'uživo': return 'LIVE';
      case 'odigrano': return 'FINISHED';
      case 'zakazana': return 'SCHEDULED';
      default: return status?.toUpperCase() || 'UNKNOWN';
    }
  };

  const MatchCard = ({ match }: { match: any }) => {
    const isLive = match.status === 'uživo' || match.status === 'live';
    const currentMinute = match.current_minute;
    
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
              {getCategoryName(match.category_id)}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
              {getStatusDisplay(match.status)}
            </span>
            {isLive && currentMinute !== undefined && currentMinute !== null && (
              <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold animate-pulse flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {currentMinute}'
              </span>
            )}
          </div>
          <div className="flex items-center text-gray-500 text-sm">
            <Clock className="w-4 h-4 mr-1" />
            {match.match_time || new Date(match.match_date).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            })}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <h3 className="font-semibold text-gray-800 mb-2">{match.home_team_name || match.teams?.[0] || 'Team A'}</h3>
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
              {match.home_score || 0}
            </div>
          </div>

          <div className="mx-6 text-gray-400 text-2xl font-light">
            VS
          </div>

          <div className="flex-1 text-center">
            <h3 className="font-semibold text-gray-800 mb-2">{match.away_team_name || match.teams?.[1] || 'Team B'}</h3>
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
              {match.away_score || 0}
            </div>
          </div>
        </div>

        {/* Match details */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(match.match_date).toLocaleDateString()}</span>
            </div>
            <div className="font-medium">
              {match.round_name || 'Round TBD'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMatches = () => {
    let matches, isLoading, error;
    
    switch (activeTab) {
      case 'all':
        matches = allMatches;
        isLoading = allLoading;
        error = allError;
        break;
      case 'today':
        matches = todayMatches;
        isLoading = todayLoading;
        error = todayError;
        break;
      case 'yesterday':
        matches = yesterdayMatches;
        isLoading = yesterdayLoading;
        error = yesterdayError;
        break;
      default:
        matches = allMatches;
        isLoading = allLoading;
        error = allError;
    }

    if (isLoading) {
      return (
        <div className="text-center py-12 text-gray-500">
          <div className="text-lg">Loading matches...</div>
        </div>
      );
    }

    if (error) {
      console.error('Matches error:', error);
      return (
        <div className="text-center py-12 text-red-500">
          <div className="text-lg">Error loading matches. Please check if your backend is running.</div>
          <div className="text-sm mt-2">Error: {error.message}</div>
        </div>
      );
    }

    if (matches.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No matches found for {activeTab === 'all' ? 'the tournament' : activeTab}</p>
        </div>
      );
    }

    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match) => (
          <MatchCard key={match.match_id} match={match} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
              activeTab === 'all'
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            All Matches
          </button>
          <button
            onClick={() => setActiveTab('today')}
            className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
              activeTab === 'today'
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Today's Matches
          </button>
          <button
            onClick={() => setActiveTab('yesterday')}
            className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
              activeTab === 'yesterday'
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Yesterday's Results
          </button>
        </div>
      </div>

      {/* Matches Grid */}
      {renderMatches()}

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

export default MatchesList;
