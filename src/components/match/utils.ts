
// Utility functions for match details

export const createTimeline = (matchDetails: any) => {
  if (!matchDetails) return [];
  
  const events = [];
  
  // Add goals to timeline
  matchDetails.goals?.forEach((goal: any) => {
    events.push({
      type: 'goal',
      minute: goal.minute || goal.goal_minute,
      player_name: goal.player_name || `${goal.first_name ?? ''} ${goal.last_name ?? ''}`.trim() || '—',
      team_name: goal.team_name,
      team_id: goal.team_id ?? null,
      is_own_goal: goal.is_own_goal,
      player_id: goal.is_own_goal ? null : (goal.player_id ?? null),
      id: goal.goal_id
    });
  });

  // Add cards to timeline
  matchDetails.cards?.forEach((card: any) => {
    events.push({
      type: 'card',
      minute: card.minute,
      player_name: card.player_name || `${card.first_name} ${card.last_name}`,
      team_name: card.team_name,
      team_id: card.team_id ?? null,
      card_type: card.card_type,
      player_id: card.player_id ?? null,
      id: card.card_id
    });
  });
  
  // Sort by minute, then by type (goals before cards), then by ID to preserve insertion order
  return events.sort((a, b) => {
    if (a.minute === b.minute) {
      if (a.type === b.type) {
        // Same minute and type - sort by ID to preserve insertion order for both goals and cards
        return a.id - b.id;
      }
      return a.type === 'goal' ? -1 : 1;
    }
    return a.minute - b.minute;
  });
};

export const getPlayerEvents = (matchDetails: any, playerName: string) => {
  if (!matchDetails) return { goals: [], cards: [] };
  
  const goals = matchDetails.goals?.filter((goal: any) => {
    const goalPlayerName = goal.player_name || `${goal.first_name} ${goal.last_name}`;
    return goalPlayerName === playerName;
  }) || [];
  
  const cards = matchDetails.cards?.filter((card: any) => {
    const cardPlayerName = card.player_name || `${card.first_name} ${card.last_name}`;
    return cardPlayerName === playerName;
  }) || [];
  
  return { goals, cards };
};

export const getTeamPlayers = (matchDetails: any, teamId: number) => {
  if (!matchDetails) return [];
  return matchDetails.players?.filter((player: any) => player.team_id === teamId) || [];
};
