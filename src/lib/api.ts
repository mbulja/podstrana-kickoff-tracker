const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API helper functions
export const api = {
  // Public endpoints - Fixed to match your backend routes exactly
  public: {
    getTeams: (categoryId?: number) => {
      if (categoryId) {
        return `${API_BASE_URL}/api/public/teams?category_id=${categoryId}`;
      }
      return `${API_BASE_URL}/api/public/teams`;
    },
    getPlayersByTeam: (teamId: number) => `${API_BASE_URL}/api/public/players/${teamId}`,
    getMatches: (date?: string, status?: string) => {
      let url = `${API_BASE_URL}/api/public/matches`;
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      if (status) params.append('status', status);
      return params.toString() ? `${url}?${params}` : url;
    },
    getMatchDetails: (matchId: number) => `${API_BASE_URL}/api/public/matches/${matchId}`,
    getMatchesByCategory: (categoryId: number) => `${API_BASE_URL}/api/public/matches/category/${categoryId}`,
    getGoalsByMatch: (matchId: number) => `${API_BASE_URL}/api/public/goals?match_id=${matchId}`,
    getCardsByMatch: (matchId: number) => `${API_BASE_URL}/api/public/cards?match_id=${matchId}`,
    getTopScorers: () => `${API_BASE_URL}/api/public/top-scorers`,
    getTopScorersByCategory: (categoryId: number) => `${API_BASE_URL}/api/public/top-scorers/category/${categoryId}`,
    searchPlayers: (teamId: number, query: string) => `${API_BASE_URL}/api/public/players/search?team_id=${teamId}&query=${query}`,
    getMatchDetailsWithStats: (matchId: number) => `${API_BASE_URL}/api/public/matches/${matchId}/details`,
    getMatchFullDetails: (matchId: number) => `${API_BASE_URL}/api/public/matches/${matchId}/full-details`,
    getMatchesByTournament: (year: number, categoryId?: number) => {
      let url = `${API_BASE_URL}/api/public/matches-by-tournament?year=${year}`;
      if (categoryId) url += `&category_id=${categoryId}`;
      return url;
    },
    getTeamStatistics: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/statistics`,
    getPlayedMatchesForTeam: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/played-matches`,
    getNextMatchForTeam: (teamId: number) => `${API_BASE_URL}/api/public/teams/${teamId}/next-match`,
    getNews: () => `${API_BASE_URL}/api/public/news`,
    getCategories: () => `${API_BASE_URL}/api/public/categories`,
    getBracket: (categoryId: number) => `${API_BASE_URL}/api/public/bracket/${categoryId}`
  },
  
  // Admin endpoints - Fixed to match your actual backend routes
  admin: {
    login: () => `${API_BASE_URL}/api/admin/login`,
    getAllMatches: () => `${API_BASE_URL}/api/admin/matches`,
    addMatch: () => `${API_BASE_URL}/api/admin/match`,
    createMatch: () => `${API_BASE_URL}/api/admin/match`,
    getTeamsByCategory: (categoryId: number) => `${API_BASE_URL}/api/admin/teams?category_id=${categoryId}`,
    updateMatchStatus: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/status`,
    updateCurrentMinute: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/current-minute`,
    endMatch: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/end`,
    addTeam: () => `${API_BASE_URL}/api/admin/teams`,
    updateTeam: (teamId: number) => `${API_BASE_URL}/api/admin/teams/${teamId}`,
    deleteTeam: (teamId: number) => `${API_BASE_URL}/api/admin/teams/${teamId}`,
    addPlayer: () => `${API_BASE_URL}/api/admin/players`,
    updatePlayer: (playerId: number) => `${API_BASE_URL}/api/admin/players/${playerId}`,
    deletePlayer: (playerId: number) => `${API_BASE_URL}/api/admin/players/${playerId}`,
    getGoals: (matchId: number) => `${API_BASE_URL}/api/admin/goals?match_id=${matchId}`,
    addGoal: () => `${API_BASE_URL}/api/admin/goals`,
    updateGoal: (goalId: number) => `${API_BASE_URL}/api/admin/goals/${goalId}`,
    deleteGoal: (goalId: number) => `${API_BASE_URL}/api/admin/goals/${goalId}`,
    addCard: () => `${API_BASE_URL}/api/admin/cards`,
    updateCard: (cardId: number) => `${API_BASE_URL}/api/admin/cards/${cardId}`,
    deleteCard: (cardId: number) => `${API_BASE_URL}/api/admin/cards/${cardId}`,
    addPlayerToMatch: () => `${API_BASE_URL}/api/admin/match-players`,
    removePlayerFromMatch: (matchPlayerId: number) => `${API_BASE_URL}/api/admin/match-players/${matchPlayerId}`,
    getPlayersByMatch: (matchId: number) => `${API_BASE_URL}/api/admin/match-players/${matchId}`,
    addSponsor: () => `${API_BASE_URL}/api/admin/sponsors`,
    updateSponsor: (sponsorId: number) => `${API_BASE_URL}/api/admin/sponsors/${sponsorId}`,
    deleteSponsor: (sponsorId: number) => `${API_BASE_URL}/api/admin/sponsors/${sponsorId}`,
    getSponsors: () => `${API_BASE_URL}/api/admin/sponsors`,
    addTournament: () => `${API_BASE_URL}/api/admin/tournaments`,
    updateTournament: (tournamentId: number) => `${API_BASE_URL}/api/admin/tournaments/${tournamentId}`,
    deleteTournament: (tournamentId: number) => `${API_BASE_URL}/api/admin/tournaments/${tournamentId}`,
    getTournaments: () => `${API_BASE_URL}/api/admin/tournaments`,
    getCategories: () => `${API_BASE_URL}/api/admin/categories`,
    addCategory: () => `${API_BASE_URL}/api/admin/categories`,
    updateCategory: (categoryId: number) => `${API_BASE_URL}/api/admin/categories/${categoryId}`,
    deleteCategory: (categoryId: number) => `${API_BASE_URL}/api/admin/categories/${categoryId}`,
    getRounds: () => `${API_BASE_URL}/api/admin/rounds`,
    addRound: () => `${API_BASE_URL}/api/admin/rounds`,
    updateRound: (roundId: number) => `${API_BASE_URL}/api/admin/rounds/${roundId}`,
    deleteRound: (roundId: number) => `${API_BASE_URL}/api/admin/rounds/${roundId}`,
    getNews: () => `${API_BASE_URL}/api/admin/news`,
    addNews: () => `${API_BASE_URL}/api/admin/news`,
    updateNews: (newsId: number) => `${API_BASE_URL}/api/admin/news/${newsId}`,
    deleteNews: (newsId: number) => `${API_BASE_URL}/api/admin/news/${newsId}`,
    getBracket: (categoryId: number) => `${API_BASE_URL}/api/admin/bracket/${categoryId}`,
    saveBracket: () => `${API_BASE_URL}/api/admin/bracket`,
    updateBracketMatch: () => `${API_BASE_URL}/api/admin/bracket/match`
  }
};

// HTTP client with error handling and auth
export const apiClient = {
  get: async (url: string) => {
    console.log('API GET:', url);
    const headers: any = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('adminToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  
  post: async (url: string, data: any) => {
    console.log('API POST:', url, data);
    const token = localStorage.getItem('adminToken');
    
    // Handle FormData differently
    if (data instanceof FormData) {
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: data
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } else {
      // Handle regular JSON data
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    }
  },
  
  put: async (url: string, data: any) => {
    console.log('API PUT:', url, data);
    const headers: any = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('adminToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const response = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  
  delete: async (url: string) => {
    console.log('API DELETE:', url);
    const headers: any = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('adminToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const response = await fetch(url, { 
      method: 'DELETE',
      headers 
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  }
};

// Helper function to get image URLs dynamically
export const getImageUrl = (imagePath: string, imageFolder: string = 'news-images') => {
  console.log(`🔍 Processing image path: ${imagePath} in folder: ${imageFolder}`);
  
  if (!imagePath) {
    console.log('❌ No image path provided, using fallback');
    return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
  }
  
  // If it's already a full URL, use it
  if (imagePath.startsWith('http')) {
    console.log('✅ Using full URL:', imagePath);
    return imagePath;
  }
  
  // If it starts with /public, construct backend URL
  if (imagePath.startsWith('/public')) {
    const fullUrl = `${API_BASE_URL}${imagePath}`;
    console.log('✅ Backend URL:', fullUrl);
    return fullUrl;
  }
  
  // For just filename, construct the full backend path
  const fullUrl = `${API_BASE_URL}/public/${imageFolder}/${imagePath}`;
  console.log('✅ Constructed backend URL:', fullUrl);
  
  return fullUrl;
};
