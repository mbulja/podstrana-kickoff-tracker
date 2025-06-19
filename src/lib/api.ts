
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API client with better error handling
export const apiClient = {
  async get(endpoint: string) {
    try {
      const token = localStorage.getItem('adminToken');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('API GET:', `${API_BASE_URL}${endpoint}`);
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API GET Error:', error);
      throw error;
    }
  },

  async post(endpoint: string, data: any) {
    try {
      const token = localStorage.getItem('adminToken');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('API POST:', `${API_BASE_URL}${endpoint}`, data);
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API POST Error:', error);
      throw error;
    }
  },

  async put(endpoint: string, data: any) {
    try {
      const token = localStorage.getItem('adminToken');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API PUT Error:', error);
      throw error;
    }
  },

  async delete(endpoint: string) {
    try {
      const token = localStorage.getItem('adminToken');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API DELETE Error:', error);
      throw error;
    }
  }
};

// Helper function for image URLs
export const getImageUrl = (imagePath: string) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_BASE_URL}${imagePath}`;
};

// API endpoints
export const api = {
  public: {
    matches: () => '/api/public/matches',
    matchDetails: (id: string) => `/api/public/matches/${id}`,
    matchesByTournament: () => '/api/public/matches-by-tournament',
    playersByTeam: (teamId: string) => `/api/public/players/${teamId}`,
    matchFullDetails: (id: string) => `/api/public/matches/${id}/full-details`,
    topScorersByCategory: (categoryId: string) => `/api/public/top-scorers/category/${categoryId}`,
    playedMatchesForTeam: (teamId: string) => `/api/public/teams/${teamId}/played-matches`,
    nextMatchForTeam: (teamId: string) => `/api/public/teams/${teamId}/next-match`,
    teamStatistics: (teamId: string) => `/api/public/teams/${teamId}/statistics`,
    teams: () => '/api/public/teams',
    searchPlayers: () => '/api/public/players/search',
    goalsByMatch: () => '/api/public/goals',
    topScorers: () => '/api/public/top-scorers',
    cardsByMatch: () => '/api/public/cards',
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
    categories: () => '/api/admin/categories',
    addCategory: () => '/api/admin/categories',
    updateCategory: (id: string) => `/api/admin/categories/${id}`,
    deleteCategory: (id: string) => `/api/admin/categories/${id}`,
    rounds: () => '/api/admin/rounds',
    addRound: () => '/api/admin/rounds',
    updateRound: (id: string) => `/api/admin/rounds/${id}`,
    deleteRound: (id: string) => `/api/admin/rounds/${id}`,
    sponsors: () => '/api/admin/sponsors',
    addSponsor: () => '/api/admin/sponsors',
    updateSponsor: (id: string) => `/api/admin/sponsors/${id}`,
    deleteSponsor: (id: string) => `/api/admin/sponsors/${id}`,
    teams: () => '/api/admin/teams',
    addTeam: () => '/api/admin/teams',
    updateTeam: (id: string) => `/api/admin/teams/${id}`,
    deleteTeam: (id: string) => `/api/admin/teams/${id}`,
    teamsByCategory: () => '/api/admin/teams',
    news: () => '/api/admin/news',
    addNews: () => '/api/admin/news',
    deleteNews: (id: string) => `/api/admin/news/${id}`,
    uploadImage: () => '/api/admin/upload-image',
    players: () => '/api/admin/players',
    addPlayer: () => '/api/admin/players',
    updatePlayer: (id: string) => `/api/admin/players/${id}`,
    deletePlayer: (id: string) => `/api/admin/players/${id}`,
    goals: () => '/api/admin/goals',
    addGoal: () => '/api/admin/goals',
    updateGoal: (goalId: string) => `/api/admin/goals/${goalId}`,
    deleteGoal: (goalId: string) => `/api/admin/goals/${goalId}`,
    cards: () => '/api/admin/cards',
    addCard: () => '/api/admin/cards',
    updateCard: (cardId: string) => `/api/admin/cards/${cardId}`,
    deleteCard: (cardId: string) => `/api/admin/cards/${cardId}`,
    matchPlayers: () => '/api/admin/match-players',
    getPlayersByMatch: (matchId: string) => `/api/admin/match-players/${matchId}`,
    removePlayerFromMatch: (matchPlayerId: string) => `/api/admin/match-players/${matchPlayerId}`,
    bracket: (categoryId: string) => `/api/admin/bracket/${categoryId}`,
    saveBracket: () => '/api/admin/bracket',
    updateBracketMatch: () => '/api/admin/bracket/match',
  }
};
