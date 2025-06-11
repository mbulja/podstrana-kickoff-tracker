const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API helper functions
export const api = {
  // Public endpoints - Updated to match backend routes
  public: {
    getTeams: (categoryId: number) => `${API_BASE_URL}/api/public/teams?category_id=${categoryId}`,
    getPlayersByTeam: (teamId: number) => `${API_BASE_URL}/api/public/players/${teamId}`,
    getMatches: (date?: string, status?: string) => {
      let url = `${API_BASE_URL}/api/public/matches`;
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      if (status) params.append('status', status);
      return params.toString() ? `${url}?${params}` : url;
    },
    getMatchDetails: (matchId: number) => `${API_BASE_URL}/api/public/match/${matchId}`,
    getGoalsByMatch: (matchId: number) => `${API_BASE_URL}/api/public/goals?match_id=${matchId}`,
    getCardsByMatch: (matchId: number) => `${API_BASE_URL}/api/public/cards?match_id=${matchId}`,
    getTopScorers: () => `${API_BASE_URL}/api/public/top-scorers`,
    getTopScorersByCategory: (categoryId: number) => `${API_BASE_URL}/api/public/top-scorers?category_id=${categoryId}`,
    searchPlayers: (teamId: number, query: string) => `${API_BASE_URL}/api/public/searchPlayers?team_id=${teamId}&query=${query}`,
    getMatchDetailsWithStats: (matchId: number) => `${API_BASE_URL}/api/public/match/${matchId}/details`,
    getMatchesByTournament: (year: number, categoryId?: number) => {
      let url = `${API_BASE_URL}/api/public/matches/tournament?year=${year}`;
      if (categoryId) url += `&category_id=${categoryId}`;
      return url;
    },
    getTeamStatistics: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/statistics`,
    getPlayedMatchesForTeam: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/matches`,
    getNextMatchForTeam: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/next-match`
  },
  
  // Admin endpoints - Keep as is since they already use /api/admin
  admin: {
    getAllMatches: () => `${API_BASE_URL}/api/admin/matches`,
    addMatch: () => `${API_BASE_URL}/api/admin/matches`,
    updateMatchStatus: (matchId: number) => `${API_BASE_URL}/api/admin/matches/${matchId}/status`,
    endMatch: (matchId: number) => `${API_BASE_URL}/api/admin/matches/${matchId}/end`,
    addTeam: () => `${API_BASE_URL}/api/admin/teams`,
    addPlayer: () => `${API_BASE_URL}/api/admin/players`,
    addGoal: () => `${API_BASE_URL}/api/admin/goals`,
    updateGoal: (goalId: number) => `${API_BASE_URL}/api/admin/goals/${goalId}`,
    deleteGoal: (goalId: number) => `${API_BASE_URL}/api/admin/goals/${goalId}`,
    addCard: () => `${API_BASE_URL}/api/admin/cards`,
    updateCard: (cardId: number) => `${API_BASE_URL}/api/admin/cards/${cardId}`,
    deleteCard: (cardId: number) => `${API_BASE_URL}/api/admin/cards/${cardId}`,
    addPlayerToMatch: () => `${API_BASE_URL}/api/admin/match-players`,
    removePlayerFromMatch: (matchPlayerId: number) => `${API_BASE_URL}/api/admin/match-players/${matchPlayerId}`,
    getPlayersByMatch: (matchId: number) => `${API_BASE_URL}/api/admin/match-players/${matchId}`
  }
};

// HTTP client with error handling
export const apiClient = {
  get: async (url: string) => {
    console.log('API GET:', url);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  
  post: async (url: string, data: any) => {
    console.log('API POST:', url, data);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  
  put: async (url: string, data: any) => {
    console.log('API PUT:', url, data);
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  
  delete: async (url: string) => {
    console.log('API DELETE:', url);
    const response = await fetch(url, { method: 'DELETE' });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  }
};
