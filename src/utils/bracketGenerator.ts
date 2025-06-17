
import { BracketMatch, BracketPosition } from '@/types/bracket';

export const generateBracketStructure = (totalTeams: number): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  
  // Calculate rounds needed (always plan for 64 but hide empty ones)
  const maxTeams = 64;
  const rounds = 6; // 64->32->16->8->4->2->1
  
  // Round 1: 32 matches (64 positions)
  for (let i = 0; i < 32; i++) {
    const isActive = (i * 2) < totalTeams && (i * 2 + 1) < totalTeams;
    matches.push({
      position_1: `R1-P${i * 2}`,
      position_2: `R1-P${i * 2 + 1}`,
      winner_position: `R2-P${Math.floor(i / 2)}`,
      round: 1,
      status: isActive ? 'scheduled' : 'empty'
    });
  }
  
  // Round 2: 16 matches
  for (let i = 0; i < 16; i++) {
    matches.push({
      position_1: `R2-P${i * 2}`,
      position_2: `R2-P${i * 2 + 1}`,
      winner_position: `R3-P${Math.floor(i / 2)}`,
      round: 2,
      status: 'empty'
    });
  }
  
  // Round 3: 8 matches  
  for (let i = 0; i < 8; i++) {
    matches.push({
      position_1: `R3-P${i * 2}`,
      position_2: `R3-P${i * 2 + 1}`,
      winner_position: `R4-P${Math.floor(i / 2)}`,
      round: 3,
      status: 'empty'
    });
  }
  
  // Round 4: Quarterfinals (4 matches)
  for (let i = 0; i < 4; i++) {
    matches.push({
      position_1: `R4-P${i * 2}`,
      position_2: `R4-P${i * 2 + 1}`,
      winner_position: `R5-P${Math.floor(i / 2)}`,
      round: 4,
      status: 'empty'
    });
  }
  
  // Round 5: Semifinals (2 matches)
  for (let i = 0; i < 2; i++) {
    matches.push({
      position_1: `R5-P${i * 2}`,
      position_2: `R5-P${i * 2 + 1}`,
      winner_position: `R6-P${Math.floor(i / 2)}`,
      round: 5,
      status: 'empty'
    });
  }
  
  // Round 6: Final (1 match)
  matches.push({
    position_1: `R6-P0`,
    position_2: `R6-P1`,
    round: 6,
    status: 'empty'
  });
  
  return matches;
};

export const activateBracketMatches = (matches: BracketMatch[], teamCount: number): BracketMatch[] => {
  return matches.map(match => {
    if (match.round === 1) {
      // Activate round 1 matches based on team count
      const matchIndex = parseInt(match.position_1.split('P')[1]) / 2;
      const isActive = (matchIndex * 2) < teamCount && (matchIndex * 2 + 1) < teamCount;
      return { ...match, status: isActive ? 'scheduled' : 'empty' };
    }
    return match;
  });
};
