
import { BracketMatch, BracketPosition } from '@/types/bracket';

export const generateBracketStructure = (totalTeams: number): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  
  // Round 1: 32 matches (64 teams total)
  for (let i = 0; i < 32; i++) {
    matches.push({
      position_1: `R1-P${i * 2}`,
      position_2: `R1-P${i * 2 + 1}`,
      winner_position: `R2-P${Math.floor(i / 2)}`,
      round: 1,
      status: 'empty',
      team_1_name: undefined,
      team_2_name: undefined,
      team_1_score: undefined,
      team_2_score: undefined
    });
  }
  
  // Round 2: 16 matches (32 teams)
  for (let i = 0; i < 16; i++) {
    matches.push({
      position_1: `R2-P${i * 2}`,
      position_2: `R2-P${i * 2 + 1}`,
      winner_position: `R3-P${Math.floor(i / 2)}`,
      round: 2,
      status: 'empty',
      team_1_name: undefined,
      team_2_name: undefined,
      team_1_score: undefined,
      team_2_score: undefined
    });
  }
  
  // Round 3: 8 matches (16 teams)
  for (let i = 0; i < 8; i++) {
    matches.push({
      position_1: `R3-P${i * 2}`,
      position_2: `R3-P${i * 2 + 1}`,
      winner_position: `R4-P${Math.floor(i / 2)}`,
      round: 3,
      status: 'empty',
      team_1_name: undefined,
      team_2_name: undefined,
      team_1_score: undefined,
      team_2_score: undefined
    });
  }
  
  // Round 4: Quarterfinals (4 matches, 8 teams)
  for (let i = 0; i < 4; i++) {
    matches.push({
      position_1: `R4-P${i * 2}`,
      position_2: `R4-P${i * 2 + 1}`,
      winner_position: `R5-P${Math.floor(i / 2)}`,
      round: 4,
      status: 'empty',
      team_1_name: undefined,
      team_2_name: undefined,
      team_1_score: undefined,
      team_2_score: undefined
    });
  }
  
  // Round 5: Semifinals (2 matches, 4 teams)
  for (let i = 0; i < 2; i++) {
    matches.push({
      position_1: `R5-P${i * 2}`,
      position_2: `R5-P${i * 2 + 1}`,
      winner_position: `R6-P${Math.floor(i / 2)}`,
      round: 5,
      status: 'empty',
      team_1_name: undefined,
      team_2_name: undefined,
      team_1_score: undefined,
      team_2_score: undefined
    });
  }
  
  // Round 6: Final (1 match, 2 teams)
  matches.push({
    position_1: `R6-P0`,
    position_2: `R6-P1`,
    round: 6,
    status: 'empty',
    team_1_name: undefined,
    team_2_name: undefined,
    team_1_score: undefined,
    team_2_score: undefined
  });
  
  return matches;
};

export const activateBracketMatches = (matches: BracketMatch[], teamCount: number): BracketMatch[] => {
  return matches.map(match => {
    if (match.round === 1) {
      // Activate all round 1 matches for 64-team bracket
      return { ...match, status: 'scheduled' as const };
    }
    return match;
  });
};
