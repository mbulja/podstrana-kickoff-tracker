
import React from 'react';

interface RoundHeaderProps {
  roundNum: number;
  totalRounds: number;
}

const RoundHeader: React.FC<RoundHeaderProps> = ({ roundNum, totalRounds }) => {
  const getRoundName = (roundNum: number) => {
    const roundNames: { [key: number]: string } = {
      [totalRounds]: 'Finale',
      [totalRounds - 1]: 'Polufinale',
      [totalRounds - 2]: 'Četvrtfinale',
      [totalRounds - 3]: 'Osmina finala',
      [totalRounds - 4]: 'Šesnaestina finala',
      [totalRounds - 5]: 'Trideset i drugina finala'
    };
    return roundNames[roundNum] || `Runda ${roundNum}`;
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
