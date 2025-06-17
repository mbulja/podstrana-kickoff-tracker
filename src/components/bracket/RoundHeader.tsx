
import React from 'react';

interface RoundHeaderProps {
  roundNum: number;
  totalRounds: number;
}

const RoundHeader: React.FC<RoundHeaderProps> = ({ roundNum, totalRounds }) => {
  const getRoundName = (roundNum: number) => {
    const roundNames: { [key: number]: string } = {
      [totalRounds]: 'Final',
      [totalRounds - 1]: 'Semifinals',
      [totalRounds - 2]: 'Quarterfinals',
      [totalRounds - 3]: 'Round of 16',
      [totalRounds - 4]: 'Round of 32',
      [totalRounds - 5]: 'Round of 64'
    };
    return roundNames[roundNum] || `Round ${roundNum}`;
  };

  return (
    <div className="bg-white shadow-md rounded-lg px-4 py-2 mb-8 border-2 border-blue-200">
      <h3 className="text-sm font-bold text-blue-800 whitespace-nowrap">
        {getRoundName(roundNum)}
      </h3>
    </div>
  );
};

export default RoundHeader;
