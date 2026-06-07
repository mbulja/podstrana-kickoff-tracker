import React from 'react';
import { Calendar } from 'lucide-react';
import { Tournament } from '@/hooks/useTournamentYear';

interface SeasonSelectorProps {
  tournaments: Tournament[];
  selectedYear: number | null;
  onYearChange: (year: number) => void;
}

const SeasonSelector: React.FC<SeasonSelectorProps> = ({ tournaments, selectedYear, onYearChange }) => {
  if (tournaments.length <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mb-6">
      <Calendar className="w-4 h-4 text-gray-500" />
      <span className="text-sm text-gray-600 font-medium">Sezona:</span>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {tournaments.map((t) => (
          <button
            key={t.year}
            onClick={() => onYearChange(t.year)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
              selectedYear === t.year
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {t.year}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SeasonSelector;
