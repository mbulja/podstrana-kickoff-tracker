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

export const api = {
  public: {
    getMatches: () => '/api/public/matches',
    getMatchDetails: (id: number) => `/api/public/matches/${id}`,
    getTeams: () => '/api/public/teams',
    getPlayers: (teamId: number) => `/api/public/players/${teamId}`,
    getBracket: (categoryId: number) => `/api/public/bracket/${categoryId}`,
  },
  admin: {
    login: () => '/api/admin/login',
    getMatches: () => '/api/admin/matches',
    addMatch: () => '/api/admin/match',
    deleteMatch: (id: number) => `/api/admin/match/${id}`,
    updateMatchStatus: (id: number) => `/api/admin/match/${id}/status`,
    endMatch: (id: number) => `/api/admin/match/${id}/end`,
    updateCurrentMinute: (id: number) => `/api/admin/match/${id}/current-minute`,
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
    getSponsors: () => '/api/admin/sponsors',
    addSponsor: () => '/api/admin/sponsors',
    updateSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    deleteSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    getBracket: (categoryId: number) => `/api/admin/bracket/${categoryId}`,
    saveBracket: () => '/api/admin/bracket',
    updateBracketMatch: () => '/api/admin/bracket/match',
  }
};
