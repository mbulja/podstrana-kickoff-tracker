
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Get token from localStorage on initialization
    this.token = localStorage.getItem('adminToken');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('adminToken', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('adminToken');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async get<T>(endpoint: string): Promise<T> {
    console.log(`API GET: ${this.baseURL}${endpoint}`);
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    console.log(`API POST: ${this.baseURL}${endpoint}`, data);
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    console.log(`API PUT: ${this.baseURL}${endpoint}`, data);
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async delete<T>(endpoint: string): Promise<T> {
    console.log(`API DELETE: ${this.baseURL}${endpoint}`);
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

// API endpoints matching your backend routes exactly
export const api = {
  public: {
    matches: (date?: string) => date ? `/api/public/matches?date=${date}` : '/api/public/matches',
    matchDetails: (id: string) => `/api/public/matches/${id}`,
    matchFullDetails: (id: string) => `/api/public/matches/${id}/full-details`,
    matchesByTournament: () => '/api/public/matches-by-tournament',
    playersByTeam: (teamId: string) => `/api/public/players/${teamId}`,
    topScorersByCategory: (categoryId: string) => `/api/public/top-scorers/category/${categoryId}`,
    playedMatchesForTeam: (teamId: string) => `/api/public/teams/${teamId}/played-matches`,
    nextMatchForTeam: (teamId: string) => `/api/public/teams/${teamId}/next-match`,
    teamStatistics: (teamId: string) => `/api/public/teams/${teamId}/statistics`,
    teams: () => '/api/public/teams',
    searchPlayers: () => '/api/public/players/search',
    goalsByMatch: (matchId?: string) => matchId ? `/api/public/goals?match_id=${matchId}` : '/api/public/goals',
    topScorers: () => '/api/public/top-scorers',
    cardsByMatch: (matchId?: string) => matchId ? `/api/public/cards?match_id=${matchId}` : '/api/public/cards',
    sponsors: () => '/api/public/sponsors',
    news: () => '/api/public/news',
    categories: () => '/api/public/categories',
    bracket: (categoryId: string) => `/api/public/bracket/${categoryId}`,
  },
  admin: {
    login: () => '/api/admin/login',
    matches: () => '/api/admin/matches',
    addMatch: () => '/api/admin/match',
    updateMatchStatus: (id: string) => `/api/admin/match/${id}/status`,
    updateMatchCurrentMinute: (id: string) => `/api/admin/match/${id}/current-minute`,
    endMatch: (id: string) => `/api/admin/match/${id}/end`,
    deleteMatch: (id: string) => `/api/admin/match/${id}`,
    getCategories: () => '/api/admin/categories',
    addCategory: () => '/api/admin/categories',
    updateCategory: (id: number) => `/api/admin/categories/${id}`,
    deleteCategory: (id: number) => `/api/admin/categories/${id}`,
    getRounds: () => '/api/admin/rounds',
    addRound: () => '/api/admin/rounds',
    updateRound: (id: number) => `/api/admin/rounds/${id}`,
    deleteRound: (id: number) => `/api/admin/rounds/${id}`,
    getSponsors: () => '/api/admin/sponsors',
    addSponsor: () => '/api/admin/sponsors',
    updateSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    deleteSponsor: (id: number) => `/api/admin/sponsors/${id}`,
    addGoal: () => '/api/admin/goals',
    updateGoal: (goalId: string) => `/api/admin/goals/${goalId}`,
    deleteGoal: (goalId: string) => `/api/admin/goals/${goalId}`,
    addCard: () => '/api/admin/cards',
    updateCard: (cardId: string) => `/api/admin/cards/${cardId}`,
    deleteCard: (cardId: string) => `/api/admin/cards/${cardId}`,
    addPlayer: () => '/api/admin/players',
    updatePlayer: (id: string) => `/api/admin/players/${id}`,
    deletePlayer: (id: string) => `/api/admin/players/${id}`,
    addTeam: () => '/api/admin/teams',
    updateTeam: (id: string) => `/api/admin/teams/${id}`,
    deleteTeam: (id: string) => `/api/admin/teams/${id}`,
    getNews: () => '/api/admin/news',
    addNews: () => '/api/admin/news',
    deleteNews: (id: string) => `/api/admin/news/${id}`,
    uploadImage: () => '/api/admin/upload-image',
    getBracket: (categoryId: string) => `/api/admin/bracket/${categoryId}`,
    saveBracket: () => '/api/admin/bracket',
    updateBracketMatch: () => '/api/admin/bracket/match',
    addPlayerToMatch: () => '/api/admin/match-players',
    getPlayersByMatch: (matchId: string) => `/api/admin/match-players/${matchId}`,
    removePlayerFromMatch: (matchPlayerId: string) => `/api/admin/match-players/${matchPlayerId}`,
  }
};

// Helper function for image URLs
export const getImageUrl = (imagePath: string) => {
  if (!imagePath) return '/placeholder.svg';
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_BASE_URL}${imagePath}`;
};
