
export interface MatchFormData {
  team1_id: number;
  team2_id: number;
  match_date?: string | null;
  match_time?: string | null;
  category_id: number;
  round_id: number;
  year: number;
  duration: number;
}

export interface MatchDetails {
  match_id: number;
  match_date: string;
  match_time: string;
  status: string;
  category_id: number;
  category_name: string;
  round_name: string;
  year: number;
  home_team_name: string;
  home_team_id: number;
  away_team_name: string;
  away_team_id: number;
  home_score: number;
  away_score: number;
  duration?: number;
  match_duration?: number;
  game_duration?: number;
  time_duration?: number;
  goals: any[];
  cards: any[];
  players: any[];
}
