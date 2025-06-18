
import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getImageUrl = (imagePath: string, folder: string = '') => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const folderPath = folder ? `/${folder}` : '';
  return `${baseUrl}${folderPath}${imagePath}`;
};

export const api = {
  public: {
    getMatches: (categoryId?: number) => categoryId ? `/api/public/matches?category_id=${categoryId}` : '/api/public/matches',
    getMatchDetails: (id: number) => `/api/public/matches/${id}`,
    getMatchFullDetails: (id: number) => `/api/public/matches/${id}/full`,
    getGoalsByMatch: (id: number) => `/api/public/matches/${id}/goals`,
    getCardsByMatch: (id: number) => `/api/public/matches/${id}/cards`,
    getTeams: (categoryId?: number) => categoryId ? `/api/public/teams?category_id=${categoryId}` : '/api/public/teams',
    getTeamStatistics: (teamId: number) => `/api/public/teams/${teamId}/statistics`,
    getPlayers: (teamId: number) => `/api/public/players/${teamId}`,
    getPlayersByTeam: (teamId: number) => `/api/public/teams/${teamId}/players`,
    getBracket: (categoryId: number) => `/api/public/bracket/${categoryId}`,
    getNews: () => '/api/public/news',
    getTopScorersByCategory: (categoryId: number) => `/api/public/top-scorers/${categoryId}`,
    getCategories: () => '/api/public/categories',
    getSponsors: () => '/api/public/sponsors',
  },
  admin: {
    login: () => '/api/admin/login',
    getMatches: () => '/api/admin/matches',
    getAllMatches: () => '/api/admin/matches',
    addMatch: () => '/api/admin/match',
    deleteMatch: (id: number) => `/api/admin/match/${id}`,
    updateMatchStatus: (id: number) => `/api/admin/match/${id}/status`,
    endMatch: (id: number) => `/api/admin/match/${id}/end`,
    updateCurrentMinute: (id: number) => `/api/admin/match/${id}/current-minute`,
    getPlayersByMatch: (id: number) => `/api/admin/match-players/${id}`,
    addPlayerToMatch: () => '/api/admin/match-players',
    removePlayerFromMatch: (id: number) => `/api/admin/match-players/${id}`,
    addGoal: () => '/api/admin/goals',
    addCard: () => '/api/admin/cards',
    deleteGoal: (id: number) => `/api/admin/goals/${id}`,
    deleteCard: (id: number) => `/api/admin/cards/${id}`,
    getCategories: () => '/api/admin/categories',
    addCategory: () => '/api/admin/categories',
    updateCategory: (id: number) => `/api/admin/categories/${id}`,
    deleteCategory: (id: number) => `/api/admin/categories/${id}`,
    getRounds: () => '/api/admin/rounds',
    addRound: () => '/api/admin/rounds',
    updateRound: (id: number) => `/api/admin/rounds/${id}`,
    deleteRound: (id: number) => `/api/admin/rounds/${id}`,
    getPlayers: () => '/api/admin/players',
    addPlayer: () => '/api/admin/players',
    updatePlayer: (id: number) => `/api/admin/players/${id}`,
    deletePlayer: (id: number) => `/api/admin/players/${id}`,
    getTeams: () => '/api/admin/teams',
    addTeam: () => '/api/admin/teams',
    updateTeam: (id: number) => `/api/admin/teams/${id}`,
    deleteTeam: (id: number) => `/api/admin/teams/${id}`,
    getSponsors: () => '/api/admin/sponsors',
    addSponsor: () => '/api/admin/sponsors',
    updateSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    deleteSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    getNews: () => '/api/admin/news',
    addNews: () => '/api/admin/news',
    updateNews: (id: number) => `/api/admin/news/${id}`,
    deleteNews: (id: number) => `/api/admin/news/${id}`,
    getBracket: (categoryId: number) => `/api/admin/bracket/${categoryId}`,
    saveBracket: () => '/api/admin/bracket',
    updateBracketMatch: () => '/api/admin/bracket/match',
  }
};
