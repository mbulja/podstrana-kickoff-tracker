import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import Navigation from '@/components/Navigation';
import MatchHeader from '@/components/match/MatchHeader';
import MatchTimeline from '@/components/match/MatchTimeline';
import TeamSquad from '@/components/match/TeamSquad';
import { createTimeline, getPlayerEvents } from '@/components/match/utils';
import { api, apiClient } from '@/lib/api';
import { useMatchSocket } from '@/hooks/useMatchSocket';

const MatchDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const matchId = id ? parseInt(id) : null;
  useMatchSocket(matchId);

  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['matchFullDetails', matchId],
    queryFn: async () => {
      if (!matchId) return null;
      try {
        return await apiClient.get(api.public.getMatchFullDetails(matchId));
      } catch {
        const [matchData, goals, cards] = await Promise.all([
          apiClient.get(api.public.getMatchDetails(matchId)),
          apiClient.get(api.public.getGoalsByMatch(matchId)).catch(() => []),
          apiClient.get(api.public.getCardsByMatch(matchId)).catch(() => []),
        ]);
        return { ...matchData, goals: goals || [], cards: cards || [], players: [] };
      }
    },
    enabled: !!matchId,
  });

  const timeline = matchDetails ? createTimeline(matchDetails) : [];
  const allPlayers = matchDetails?.players || [];

  const homeTeamPlayers = allPlayers.filter((p: any) => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim();
    if (name === 'Autogol' || p.first_name === 'Autogol') return false;
    return Number(p.team_id) === Number(matchDetails?.home_team_id);
  });

  const awayTeamPlayers = allPlayers.filter((p: any) => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim();
    if (name === 'Autogol' || p.first_name === 'Autogol') return false;
    return Number(p.team_id) === Number(matchDetails?.away_team_id);
  });

  const matchDuration = matchDetails?.duration || 30;
  const getPlayerEventsForMatch = (playerId: number) => getPlayerEvents(matchDetails, playerId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="h-6 w-32 bg-gray-200 rounded mb-6 animate-pulse" />
          <div className="space-y-4 animate-pulse">
            <div className="h-52 bg-gray-200 rounded-2xl" />
            <div className="h-36 bg-gray-200 rounded-2xl" />
            <div className="h-48 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !matchDetails) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-5xl text-center">
          <p className="text-gray-500 text-lg">Detalji utakmice nisu pronađeni.</p>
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

  const title = matchDetails.home_team_name && matchDetails.away_team_name
    ? `${matchDetails.home_team_name} vs ${matchDetails.away_team_name} | Malonogometni turnir Podstrana`
    : 'Utakmica | Malonogometni turnir Podstrana';

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={`Detalji utakmice ${matchDetails.home_team_name ?? ''} vs ${matchDetails.away_team_name ?? ''} na Malonogometnom turniru Podstrana.`} />
        <meta property="og:title" content={title} />
      </Helmet>
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Natrag na utakmice
        </button>

        <div className="space-y-5">
          <MatchHeader matchDetails={matchDetails} />

          <MatchTimeline
            timeline={timeline}
            duration={matchDuration}
            homeTeamName={matchDetails.home_team_name}
            awayTeamName={matchDetails.away_team_name}
            homeTeamId={matchDetails.home_team_id}
            awayTeamId={matchDetails.away_team_id}
          />

          {(homeTeamPlayers.length > 0 || awayTeamPlayers.length > 0) && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {homeTeamPlayers.length > 0 && (
                <TeamSquad
                  teamName={matchDetails.home_team_name}
                  teamId={matchDetails.home_team_id}
                  players={homeTeamPlayers}
                  teamColor="blue"
                  getPlayerEvents={getPlayerEventsForMatch}
                  teamLeader={matchDetails.home_team_leader}
                />
              )}
              {awayTeamPlayers.length > 0 && (
                <TeamSquad
                  teamName={matchDetails.away_team_name}
                  teamId={matchDetails.away_team_id}
                  players={awayTeamPlayers}
                  teamColor="red"
                  getPlayerEvents={getPlayerEventsForMatch}
                  teamLeader={matchDetails.away_team_leader}
                />
              )}
            </div>
          )}

          {timeline.length === 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">
              Za ovu utakmicu još nisu zabilježeni golovi ili kartoni.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchDetailPage;
