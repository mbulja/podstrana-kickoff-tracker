const PRODUCTION_API_URL = 'https://turnir-backend.onrender.com'; // Zamijenite s vašim stvarnim Render URL-om

// Koristimo environment varijablu ako postoji, inače fallback na production URL
const API_BASE_URL = import.meta.env.VITE_API_URL || PRODUCTION_API_URL;

// Za development, možete koristiti localhost
const DEVELOPMENT_API_URL = 'http://localhost:5000';

// Automatska detekcija environmenta - popravljena za production
const getApiBaseUrl = () => {
  // Ako je eksplicitno postavljena VITE_API_URL, koristi je
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Provjeri jesmo li na production domeni
  const hostname = window.location.hostname;
  if (hostname === 'www.malonogometniturnirpodstrana.hr' || hostname === 'malonogometniturnirpodstrana.hr') {
    return PRODUCTION_API_URL;
  }
  
  // Za sve ostale domene (uključujući Lovable preview), koristi production URL
  return PRODUCTION_API_URL;
};

const FINAL_API_BASE_URL = getApiBaseUrl();

console.log('🌐 API Base URL:', FINAL_API_BASE_URL);
console.log('🔧 Environment:', import.meta.env.DEV ? 'Development' : 'Production');
console.log('🌍 Current hostname:', window.location.hostname);

// API helper functions
export const api = {
  // Public endpoints - Fixed to match your backend routes exactly
  public: {
    getTeams: (categoryId?: number) => {
      if (categoryId) {
        return `${FINAL_API_BASE_URL}/api/public/teams?category_id=${categoryId}`;
      }
      return `${FINAL_API_BASE_URL}/api/public/teams`;
    },
    getPlayersByTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/players/${teamId}`,
    getPlayerCareer: (playerId: number) => `${FINAL_API_BASE_URL}/api/public/players/${playerId}/career`,
    getMatches: (date?: string, status?: string) => {
      let url = `${FINAL_API_BASE_URL}/api/public/matches`;
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      if (status) params.append('status', status);
      return params.toString() ? `${url}?${params}` : url;
    },
    getMatchDetails: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/matches/${matchId}`,
    getMatchesByCategory: (categoryId: number) => `${FINAL_API_BASE_URL}/api/public/matches/category/${categoryId}`,
    getGoalsByMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/goals?match_id=${matchId}`,
    getCardsByMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/cards?match_id=${matchId}`,
    getTopScorers: () => `${FINAL_API_BASE_URL}/api/public/top-scorers`,
    getTopScorersByCategory: (categoryId: number) => `${FINAL_API_BASE_URL}/api/public/top-scorers/category/${categoryId}`,
    searchPlayers: (teamId: number, query: string) => `${FINAL_API_BASE_URL}/api/public/players/search?team_id=${teamId}&query=${query}`,
    getMatchDetailsWithStats: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/matches/${matchId}/details`,
    getMatchFullDetails: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/matches/${matchId}/full-details`,
    getMatchesByTournament: (year: number, categoryId?: number) => {
      let url = `${FINAL_API_BASE_URL}/api/public/matches-by-tournament?year=${year}`;
      if (categoryId) url += `&category_id=${categoryId}`;
      return url;
    },
    getTeamById: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}`,
    getTeamStatistics: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}/statistics`,
    getTeamSeasons: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}/seasons`,
    getTeamChampionships: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}/championships`,
    searchTeamsGlobal: (query: string) => `${FINAL_API_BASE_URL}/api/public/teams/search-global?q=${encodeURIComponent(query)}`,
    getPlayedMatchesForTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}/played-matches`,
    getNextMatchForTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/public/teams/${teamId}/next-match`,
    getNews: (year?: number | null) => year ? `${FINAL_API_BASE_URL}/api/public/news?year=${year}` : `${FINAL_API_BASE_URL}/api/public/news`,
    getCategories: () => `${FINAL_API_BASE_URL}/api/public/categories`,
    getBracket: (categoryId: number) => `${FINAL_API_BASE_URL}/api/public/bracket/${categoryId}`,
    getServerTime: () => `${FINAL_API_BASE_URL}/api/public/server-time`,
    getSponsors: (year?: number | null) => year ? `${FINAL_API_BASE_URL}/api/public/sponsors?year=${year}` : `${FINAL_API_BASE_URL}/api/public/sponsors`,
    getTournaments: () => `${FINAL_API_BASE_URL}/api/public/tournaments`,
    getBracketSlots: (year: number, categoryId: number) => `${FINAL_API_BASE_URL}/api/public/bracket-slots?year=${year}&category_id=${categoryId}`,
    getHallOfFame: () => `${FINAL_API_BASE_URL}/api/public/hall-of-fame`,
    getSeasonAwards: () => `${FINAL_API_BASE_URL}/api/public/awards`,
    getPlayersBySeason: (year: number, categoryId?: number) =>
      categoryId
        ? `${FINAL_API_BASE_URL}/api/public/players/by-season?year=${year}&category_id=${categoryId}`
        : `${FINAL_API_BASE_URL}/api/public/players/by-season?year=${year}`,
    searchPlayersGlobal: (query: string) =>
      `${FINAL_API_BASE_URL}/api/public/players/search-global?q=${encodeURIComponent(query)}`,
  },
  
  // Admin endpoints - Fixed to match your actual backend routes
  admin: {
    login: () => `${FINAL_API_BASE_URL}/api/admin/login`,
    verifyToken: () => `${FINAL_API_BASE_URL}/api/admin/verify-token`,
    getAllMatches: () => `${FINAL_API_BASE_URL}/api/admin/matches`,
    addMatch: () => `${FINAL_API_BASE_URL}/api/admin/match`,
    createMatch: () => `${FINAL_API_BASE_URL}/api/admin/match`,
    getTeamsByCategory: (categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/teams?category_id=${categoryId}`,
    updateMatchStatus: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/status`,
    updateCurrentMinute: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/current-minute`,
    updateMatchCurrentMinute: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/current-minute`,
    endMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/end`,
    walkovertMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/walkover`,
    addTeam: () => `${FINAL_API_BASE_URL}/api/admin/teams`,
    enrollTeamInSeason: () => `${FINAL_API_BASE_URL}/api/admin/teams/enroll`,
    getTeamsAvailableForSeason: (year: number) => `${FINAL_API_BASE_URL}/api/admin/teams/available?year=${year}`,
    updateTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/admin/teams/${teamId}`,
    deleteTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/admin/teams/${teamId}`,
    getPlayersByTeam: (teamId: number) => `${FINAL_API_BASE_URL}/api/admin/teams/${teamId}/players`,
    addPlayer: () => `${FINAL_API_BASE_URL}/api/admin/players`,
    updatePlayer: (playerId: number) => `${FINAL_API_BASE_URL}/api/admin/players/${playerId}`,
    deletePlayer: (playerId: number) => `${FINAL_API_BASE_URL}/api/admin/players/${playerId}`,
    getGoals: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/goals?match_id=${matchId}`,
    addGoal: () => `${FINAL_API_BASE_URL}/api/admin/goals`,
    updateGoal: (goalId: number) => `${FINAL_API_BASE_URL}/api/admin/goals/${goalId}`,
    deleteGoal: (goalId: number) => `${FINAL_API_BASE_URL}/api/admin/goals/${goalId}`,
    getCards: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/cards?match_id=${matchId}`,
    addCard: () => `${FINAL_API_BASE_URL}/api/admin/cards`,
    updateCard: (cardId: number) => `${FINAL_API_BASE_URL}/api/admin/cards/${cardId}`,
    deleteCard: (cardId: number) => `${FINAL_API_BASE_URL}/api/admin/cards/${cardId}`,
    addPlayerToMatch: () => `${FINAL_API_BASE_URL}/api/admin/match-players`,
    removePlayerFromMatch: (matchPlayerId: number) => `${FINAL_API_BASE_URL}/api/admin/match-players/${matchPlayerId}`,
    getPlayersByMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match-players/${matchId}`,
    getAvailablePlayersForMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match-players/${matchId}/available`,
    getMatchPlayers: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match-players/${matchId}`,
    getMatchDetails: (matchId: number) => `${FINAL_API_BASE_URL}/api/public/matches/${matchId}/full-details`,
    addSponsor: () => `${FINAL_API_BASE_URL}/api/admin/sponsors`,
    updateSponsor: (sponsorId: number) => `${FINAL_API_BASE_URL}/api/admin/sponsors/${sponsorId}`,
    deleteSponsor: (sponsorId: number) => `${FINAL_API_BASE_URL}/api/admin/sponsors/${sponsorId}`,
    getSponsors: () => `${FINAL_API_BASE_URL}/api/admin/sponsors`,
    addTournament: () => `${FINAL_API_BASE_URL}/api/admin/tournaments`,
    updateTournament: (tournamentId: number) => `${FINAL_API_BASE_URL}/api/admin/tournaments/${tournamentId}`,
    deleteTournament: (tournamentId: number) => `${FINAL_API_BASE_URL}/api/admin/tournaments/${tournamentId}`,
    getTournaments: () => `${FINAL_API_BASE_URL}/api/admin/tournaments`,
    getCategories: () => `${FINAL_API_BASE_URL}/api/admin/categories`,
    addCategory: () => `${FINAL_API_BASE_URL}/api/admin/categories`,
    updateCategory: (categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/categories/${categoryId}`,
    deleteCategory: (categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/categories/${categoryId}`,
    getRounds: () => `${FINAL_API_BASE_URL}/api/admin/rounds`,
    addRound: () => `${FINAL_API_BASE_URL}/api/admin/rounds`,
    updateRound: (roundId: number) => `${FINAL_API_BASE_URL}/api/admin/rounds/${roundId}`,
    deleteRound: (roundId: number) => `${FINAL_API_BASE_URL}/api/admin/rounds/${roundId}`,
    getNews: () => `${FINAL_API_BASE_URL}/api/admin/news`,
    addNews: () => `${FINAL_API_BASE_URL}/api/admin/news`,
    updateNews: (newsId: number) => `${FINAL_API_BASE_URL}/api/admin/news/${newsId}`,
    deleteNews: (newsId: number) => `${FINAL_API_BASE_URL}/api/admin/news/${newsId}`,
    getBracket: (categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/bracket/${categoryId}`,
    saveBracket: () => `${FINAL_API_BASE_URL}/api/admin/bracket`,
    updateBracketMatch: () => `${FINAL_API_BASE_URL}/api/admin/bracket/match`,
    deleteMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}`,
    updateMatch: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}`,
    // Add penalty management endpoints
    addPenaltyScores: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/penalties`,
    clearPenaltyScores: (matchId: number) => `${FINAL_API_BASE_URL}/api/admin/match/${matchId}/penalties`,
    getGoalStatistics: () => `${FINAL_API_BASE_URL}/api/admin/goals/statistics`,
    createBracketStructure: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/create-structure`,
    assignMatchToCell: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/assign-match`,
    getBracketSlots: (year: number, categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/bracket-slots?year=${year}&category_id=${categoryId}`,
    getUnassignedMatches: (year: number, categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/unassigned-matches?year=${year}&category_id=${categoryId}`,
    syncBracket: (year: number, categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/sync?year=${year}&category_id=${categoryId}`,
    assignTeamToSlot: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/assign-team`,
    clearMatchFromCell: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/clear-match`,
    clearTeamFromSlot: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/clear-team`,
    toggleByeCell: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/toggle-bye`,
    slotWalkover: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/slot-walkover`,
    linkPrelimCell: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/link-prelim`,
    unlinkPrelimCell: () => `${FINAL_API_BASE_URL}/api/admin/bracket-slots/unlink-prelim`,
    getTopScorersByCategory: (categoryId: number, year: number) => `${FINAL_API_BASE_URL}/api/admin/scorer-tiebreaks?category_id=${categoryId}&year=${year}`,
    updateScorerTiebreaks: () => `${FINAL_API_BASE_URL}/api/admin/scorer-tiebreaks`,
    getAwards: (year: number, categoryId?: number) => categoryId
      ? `${FINAL_API_BASE_URL}/api/admin/awards?year=${year}&category_id=${categoryId}`
      : `${FINAL_API_BASE_URL}/api/admin/awards?year=${year}`,
    setAward: () => `${FINAL_API_BASE_URL}/api/admin/awards`,
    getPlayersByCategory: (categoryId: number, year: number) => `${FINAL_API_BASE_URL}/api/admin/players-by-category?category_id=${categoryId}&year=${year}`,
    getHallOfFameAdmin: (year?: number) => year
      ? `${FINAL_API_BASE_URL}/api/admin/hall-of-fame?year=${year}`
      : `${FINAL_API_BASE_URL}/api/admin/hall-of-fame`,
    upsertHallOfFame: () => `${FINAL_API_BASE_URL}/api/admin/hall-of-fame`,
    deleteHallOfFame: (year: number, categoryId: number) => `${FINAL_API_BASE_URL}/api/admin/hall-of-fame/${year}/${categoryId}`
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
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `HTTP error! status: ${response.status}`);
      }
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
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `HTTP error! status: ${response.status}`);
      }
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

// FIXED: Helper function to get image URLs dynamically - Updated for all image types
export const getImageUrl = (imagePath: string, imageFolder: string = 'news-images') => {
  console.log(`🔍 Processing image path: ${imagePath} in folder: ${imageFolder}`);
  console.log(`🔗 Using backend URL: ${FINAL_API_BASE_URL}`);
  
  if (!imagePath) {
    console.log('❌ No image path provided, using fallback');
    return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
  }
  
  // If it's already a full URL, use it
  if (imagePath.startsWith('http')) {
    console.log('✅ Using full URL:', imagePath);
    return imagePath;
  }
  
  // For paths that already start with folder (like /team-photos/filename.jpg)
  let cleanPath = imagePath;
  
  // Ensure it starts with /
  if (!cleanPath.startsWith('/')) {
    cleanPath = `/${cleanPath}`;
  }
  
  console.log('🔧 Clean path:', cleanPath);
  
  // Construct final URL: backend URL + /uploads2 + path (using uploads2 folder)
  const fullUrl = `${FINAL_API_BASE_URL}/uploads2${cleanPath}`;
  console.log('✅ Final constructed URL:', fullUrl);
  
  return fullUrl;
};

// Helper function specifically for team images
export const getTeamImageUrl = (teamPhoto: string) => {
  console.log('🏆 Processing team image path:', teamPhoto);
  
  if (!teamPhoto) return null;
  
  // If it's already a full URL, use it as is
  if (teamPhoto.startsWith('http')) return teamPhoto;
  
  // If it starts with /, it's the new format from backend
  if (teamPhoto.startsWith('/')) {
    const backendUrl = FINAL_API_BASE_URL;
    const fullUrl = `${backendUrl}/uploads2${teamPhoto}`;
    console.log('🏆 Constructed team URL:', fullUrl);
    return fullUrl;
  }
  
  // Fallback for old format
  return `${FINAL_API_BASE_URL}/uploads2/team-photos/${teamPhoto}`;
};

// NEW: Helper function specifically for news images - using same logic as teams
export const getNewsImageUrl = (imagePath: string) => {
  console.log('📰 Processing news image path:', imagePath);
  
  if (!imagePath) {
    console.log('❌ No news image path provided, using fallback');
    return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
  }
  
  // If it's already a full URL, use it as is
  if (imagePath.startsWith('http')) {
    console.log('✅ Using full news URL:', imagePath);
    return imagePath;
  }
  
  // If it starts with /, it's the new format from backend
  if (imagePath.startsWith('/')) {
    const backendUrl = FINAL_API_BASE_URL;
    const fullUrl = `${backendUrl}/uploads2${imagePath}`;
    console.log('📰 Constructed news URL:', fullUrl);
    return fullUrl;
  }
  
  // Fallback for old format - just filename
  const fullUrl = `${FINAL_API_BASE_URL}/uploads2/news-images/${imagePath}`;
  console.log('📰 Constructed fallback news URL:', fullUrl);
  return fullUrl;
};

// NEW: Helper function specifically for sponsor images - using same logic as teams
export const getSponsorImageUrl = (logoUrl: string) => {
  console.log('🏢 Processing sponsor image path:', logoUrl);
  
  if (!logoUrl) return null;
  
  // If it's already a full URL, use it as is
  if (logoUrl.startsWith('http')) {
    console.log('✅ Using full sponsor URL:', logoUrl);
    return logoUrl;
  }
  
  // Check for local Lovable uploads (like teams)
  if (logoUrl.startsWith('/lovable-uploads/') || logoUrl.includes('lovable-uploads')) {
    const localUrl = logoUrl.startsWith('/') ? logoUrl : `/${logoUrl}`;
    console.log('📁 SPONSORS - Using local upload:', localUrl);
    return localUrl;
  }
  
  // If it starts with /, it's the new format from backend (like /sponsors-photos/filename.jpg)
  if (logoUrl.startsWith('/')) {
    const backendUrl = FINAL_API_BASE_URL;
    const fullUrl = `${backendUrl}/uploads2${logoUrl}`;
    console.log('🏢 Constructed sponsor URL:', fullUrl);
    return fullUrl;
  }
  
  // Fallback for old format - just filename
  const fullUrl = `${FINAL_API_BASE_URL}/uploads2/sponsors-photos/${logoUrl}`;
  console.log('🏢 Constructed fallback sponsor URL:', fullUrl);
  return fullUrl;
};
