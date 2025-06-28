
export interface BracketPosition {
  position_id: string;
  round: number;
  position_in_round: number;
  team_id?: number;
  team_name?: string;
  is_active: boolean;
}

export interface BracketMatch {
  match_id?: number;
  position_1: string;
  position_2: string;
  winner_position?: string;
  team_1_name?: string;
  team_2_name?: string;
  team_1_score?: number | string; // Changed to allow string
  team_2_score?: number | string; // Changed to allow string
  status: 'empty' | 'scheduled' | 'finished';
  round: number;
  match_details?: any;
  linked_match_id?: number; // This links to your existing matches table
}

export interface BracketStructure {
  category_id: number;
  total_teams: number;
  positions: BracketPosition[];
  matches: BracketMatch[];
}

export interface SimpleBracketData {
  bracket_id?: number;
  category_id: number;
  bracket_name: string;
  bracket_data: BracketMatch[]; // JSON field storing all bracket info
  created_at?: string;
  updated_at?: string;
}
