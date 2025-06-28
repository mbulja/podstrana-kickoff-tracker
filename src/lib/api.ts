
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const adminAuth = localStorage.getItem('adminAuth');
    if (adminAuth && config.headers) {
      config.headers['Authorization'] = `Bearer ${adminAuth}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getTeamImageUrl = (teamPhoto: string) => {
  return `${API_BASE_URL}/uploads/team_photos/${teamPhoto}`;
};

export const getImageUrl = (imagePath: string) => {
  return `${API_BASE_URL}/uploads/${imagePath}`;
};

export { apiClient };

export const api = {
  public: {
    getMatches: (date?: string) => `${API_BASE_URL}/api/public/matches${date ? `?date=${date}` : ''}`,
    getMatchDetails: (id: number) => `${API_BASE_URL}/api/public/matches/${id}`,
    getMatchesByTournament: () => `${API_BASE_URL}/api/public/matches-by-tournament`,
    getPlayersByTeam: (team_id: number) => `${API_BASE_URL}/api/public/players/${team_id}`,
    getMatchFullDetails: (id: number) => `${API_BASE_URL}/api/public/matches/${id}/full-details`,
    getTopScorersByCategory: (category_id: number) => `${API_BASE_URL}/api/public/top-scorers/category/${category_id}`,
    getPlayedMatchesForTeam: (team_id: number) => `${API_BASE_URL}/api/public/teams/${team_id}/played-matches`,
    getNextMatchForTeam: (team_id: number) => `${API_BASE_URL}/api/public/teams/${team_id}/next-match`,
    getTeamStatistics: (team_id: number) => `${API_BASE_URL}/api/public/teams/${team_id}/statistics`,
    getTeams: (category_id: number) => `${API_BASE_URL}/api/public/teams?category_id=${category_id}`,
    searchPlayers: (query: string) => `${API_BASE_URL}/api/public/players/search?q=${query}`,
    getGoalsByMatch: (match_id: number) => `${API_BASE_URL}/api/public/goals?match_id=${match_id}`,
    getTopScorers: () => `${API_BASE_URL}/api/public/top-scorers`,
    getCardsByMatch: (match_id: number) => `${API_BASE_URL}/api/public/cards?match_id=${match_id}`,
    getSponsors: () => `${API_BASE_URL}/api/public/sponsors`,
    getAllNews: () => `${API_BASE_URL}/api/public/news`,
    getNews: () => `${API_BASE_URL}/api/public/news`,
    getCategories: () => `${API_BASE_URL}/api/public/categories`,
    getBracket: (categoryId: number) => `${API_BASE_URL}/api/public/bracket/${categoryId}`,
    getMatchesByCategory: (category_id: number) => `${API_BASE_URL}/api/public/matches/category/${category_id}`,
    getMatchDetailsOld: (id: number) => `${API_BASE_URL}/api/public/match/${id}`,
    getServerTime: () => `${API_BASE_URL}/api/public/server-time`,
  },
  admin: {
    login: () => `${API_BASE_URL}/api/admin/login`,
    adminLogin: () => `${API_BASE_URL}/api/admin/login`,
    verifyToken: () => `${API_BASE_URL}/api/admin/verify-token`,
    deleteMatch: (id: number) => `${API_BASE_URL}/api/admin/match/${id}`,
    getCategories: () => `${API_BASE_URL}/api/admin/categories`,
    addCategory: () => `${API_BASE_URL}/api/admin/categories`,
    updateCategory: (id: number) => `${API_BASE_URL}/api/admin/categories/${id}`,
    deleteCategory: (id: number) => `${API_BASE_URL}/api/admin/categories/${id}`,
    getRounds: () => `${API_BASE_URL}/api/admin/rounds`,
    addRound: () => `${API_BASE_URL}/api/admin/rounds`,
    updateRound: (id: number) => `${API_BASE_URL}/api/admin/rounds/${id}`,
    deleteRound: (id: number) => `${API_BASE_URL}/api/admin/rounds/${id}`,
    getSponsors: () => `${API_BASE_URL}/api/admin/sponsors`,
    addSponsor: () => `${API_BASE_URL}/api/admin/sponsors`,
    updateSponsor: (id: number) => `${API_BASE_URL}/api/admin/sponsors/${id}`,
    deleteSponsor: (id: number) => `${API_BASE_URL}/api/admin/sponsors/${id}`,
    addGoal: () => `${API_BASE_URL}/api/admin/goals`,
    getGoals: () => `${API_BASE_URL}/api/admin/goals`,
    addCard: () => `${API_BASE_URL}/api/admin/cards`,
    getCards: () => `${API_BASE_URL}/api/admin/cards`,
    addMatch: () => `${API_BASE_URL}/api/admin/match`,
    createMatch: () => `${API_BASE_URL}/api/admin/match`,
    addPlayer: () => `${API_BASE_URL}/api/admin/players`,
    getAllMatches: (date?: string) => `${API_BASE_URL}/api/admin/matches${date ? `?date=${date}` : ''}`,
    endMatch: (id: number) => `${API_BASE_URL}/api/admin/match/${id}/end`,
    addPlayerToMatch: () => `${API_BASE_URL}/api/admin/match-players`,
    getPlayersByMatch: (match_id: number) => `${API_BASE_URL}/api/admin/match-players/${match_id}`,
    removePlayerFromMatch: (match_player_id: number) => `${API_BASE_URL}/api/admin/match-players/${match_player_id}`,
    updateMatchStatus: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/status`,
    updateGoal: (goal_id: number) => `${API_BASE_URL}/api/admin/goals/${goal_id}`,
    deleteGoal: (goal_id: number) => `${API_BASE_URL}/api/admin/goals/${goal_id}`,
    updateCard: (card_id: number) => `${API_BASE_URL}/api/admin/cards/${card_id}`,
    deleteCard: (card_id: number) => `${API_BASE_URL}/api/admin/cards/${card_id}`,
    addTeam: () => `${API_BASE_URL}/api/admin/teams`,
    updateMatchCurrentMinute: (id: number) => `${API_BASE_URL}/api/admin/match/${id}/current-minute`,
    updateCurrentMinute: (id: number) => `${API_BASE_URL}/api/admin/match/${id}/current-minute`,
    updateTeam: (id: number) => `${API_BASE_URL}/api/admin/teams/${id}`,
    deleteTeam: (id: number) => `${API_BASE_URL}/api/admin/teams/${id}`,
    getNews: () => `${API_BASE_URL}/api/admin/news`,
    addNews: () => `${API_BASE_URL}/api/admin/news`,
    deleteNews: (id: number) => `${API_BASE_URL}/api/admin/news/${id}`,
    uploadImage: () => `${API_BASE_URL}/api/admin/upload-image`,
    getBracket: (categoryId: number) => `${API_BASE_URL}/api/admin/bracket/${categoryId}`,
    saveBracket: () => `${API_BASE_URL}/api/admin/bracket`,
    updateBracketMatch: () => `${API_BASE_URL}/api/admin/bracket/match`,
    updatePlayer: (id: number) => `${API_BASE_URL}/api/admin/players/${id}`,
    deletePlayer: (id: number) => `${API_BASE_URL}/api/admin/players/${id}`,
    addPenaltyScores: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/penalties`,
    clearPenaltyScores: (matchId: number) => `${API_BASE_URL}/api/admin/match/${matchId}/penalties`,
  }
};
