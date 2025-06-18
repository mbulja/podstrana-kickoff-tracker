
import { BracketMatch, BracketPosition } from '@/types/bracket';

// Generate bracket structure based on team count
export const generateBracketStructure = (totalTeams: number, categoryName?: string): BracketMatch[] => {
  console.log(`Generating bracket for ${totalTeams} teams (category: ${categoryName})`);
  
  if (totalTeams === 64) {
    return generate64TeamBracket();
  } else if (totalTeams === 16) {
    return generate16TeamBracket();
  } else if (totalTeams === 8) {
    return generate8TeamBracket();
  } else if (totalTeams === 4) {
    return generate4TeamBracket();
  } else {
    // Default fallback
    return generate64TeamBracket();
  }
};

// 64-team bracket (6 rounds) - for Seniors
const generate64TeamBracket = (): BracketMatch[] => {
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

// 16-team bracket (4 rounds) - for Veterans
const generate16TeamBracket = (): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  
  // Round 1: 8 matches (16 teams)
  for (let i = 0; i < 8; i++) {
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
  
  // Round 2: Quarterfinals (4 matches, 8 teams)
  for (let i = 0; i < 4; i++) {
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
  
  // Round 3: Semifinals (2 matches, 4 teams)
  for (let i = 0; i < 2; i++) {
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
  
  // Round 4: Final (1 match, 2 teams)
  matches.push({
    position_1: `R4-P0`,
    position_2: `R4-P1`,
    round: 4,
    status: 'empty',
    team_1_name: undefined,
    team_2_name: undefined,
    team_1_score: undefined,
    team_2_score: undefined
  });
  
  return matches;
};

// 8-team bracket (3 rounds) - for Youth
const generate8TeamBracket = (): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  
  // Round 1: Quarterfinals (4 matches, 8 teams)
  for (let i = 0; i < 4; i++) {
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
  
  // Round 2: Semifinals (2 matches, 4 teams)
  for (let i = 0; i < 2; i++) {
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
  
  // Round 3: Final (1 match, 2 teams)
  matches.push({
    position_1: `R3-P0`,
    position_2: `R3-P1`,
    round: 3,
    status: 'empty',
    team_1_name: undefined,
    team_2_name: undefined,
    team_1_score: undefined,
    team_2_score: undefined
  });
  
  return matches;
};

// 4-team bracket (2 rounds) - for Defenders
const generate4TeamBracket = (): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  
  // Round 1: Semifinals (2 matches, 4 teams)
  for (let i = 0; i < 2; i++) {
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
  
  // Round 2: Final (1 match, 2 teams)
  matches.push({
    position_1: `R2-P0`,
    position_2: `R2-P1`,
    round: 2,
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
      // Activate all round 1 matches
      return { ...match, status: 'scheduled' as const };
    }
    return match;
  });
};

// Helper function to get team count based on category name
export const getTeamCountByCategory = (categoryName: string): number => {
  const lowerName = categoryName.toLowerCase();
  
  if (lowerName.includes('senior') || lowerName.includes('seniori')) {
    return 64;
  } else if (lowerName.includes('veteran') || lowerName.includes('veterani')) {
    return 16;
  } else if (lowerName.includes('mlad') || lowerName.includes('youth') || lowerName.includes('mlade')) {
    return 8;
  } else if (lowerName.includes('branitelj') || lowerName.includes('defender')) {
    return 4;
  }
  
  // Default to 64 teams if category not recognized
  return 64;
};
