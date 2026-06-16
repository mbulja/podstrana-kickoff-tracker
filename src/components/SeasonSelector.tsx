import { Calendar, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const SeasonSelector = () => {
  const { selectedYear, setSelectedYear, tournaments } = useTournamentSeason();
  if (tournaments.length <= 1) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Sezona {selectedYear}</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className="bg-white border border-gray-200 shadow-xl rounded-xl z-50 p-1
          data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2
          data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2
          duration-150"
      >
        {tournaments.map((t) => (
          <DropdownMenuItem
            key={t.year}
            onClick={() => setSelectedYear(t.year)}
            className={`text-sm cursor-pointer rounded-lg px-3 py-2.5 ${
              t.year === selectedYear ? 'font-bold text-blue-600 bg-blue-50' : 'text-gray-700'
            }`}
          >
            Sezona {t.year}
            {t.status === 'active' && (
              <span className="ml-2 text-xs text-green-600">● aktivan</span>
            )}
            {t.status === 'completed' && (
              <span className="ml-2 text-xs text-gray-400">završen</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SeasonSelector;
