import React from 'react';
import { ChevronDown, Calendar } from 'lucide-react';
import { Tournament } from '@/hooks/useAdminSeason';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface AdminSeasonBannerProps {
  activeYear: number | null;
  tournaments: Tournament[];
  onYearChange: (year: number) => void;
}

const statusLabel = (status: string) => {
  if (status === 'active') return 'Aktivan';
  if (status === 'completed') return 'Završen';
  return 'U pripremi';
};

const statusColor = (status: string) => {
  if (status === 'active') return 'bg-green-100 text-green-700';
  if (status === 'completed') return 'bg-gray-100 text-gray-600';
  return 'bg-yellow-100 text-yellow-700';
};

const AdminSeasonBanner: React.FC<AdminSeasonBannerProps> = ({ activeYear, tournaments, onYearChange }) => {
  const activeTournament = tournaments.find(t => t.year === activeYear);

  return (
    <div className="bg-blue-50 border-b border-blue-100 px-4 py-2">
      <div className="container mx-auto flex items-center gap-3">
        <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
        <span className="text-sm text-blue-700 font-medium">Aktivna sezona:</span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 text-sm border-blue-200 bg-white gap-1">
              <span className="font-bold text-blue-700">{activeYear ?? '—'}</span>
              {activeTournament && (
                <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${statusColor(activeTournament.status)}`}>
                  {statusLabel(activeTournament.status)}
                </span>
              )}
              <ChevronDown className="w-3 h-3 text-gray-500 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {tournaments.map(t => (
              <DropdownMenuItem
                key={t.year}
                onClick={() => onYearChange(t.year)}
                className={t.year === activeYear ? 'bg-blue-50 font-semibold' : ''}
              >
                <span className="mr-2 font-bold">{t.year}</span>
                <span className={`px-1.5 py-0.5 rounded text-xs ${statusColor(t.status)}`}>
                  {statusLabel(t.status)}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="text-xs text-blue-500 ml-1">
          Sve akcije (dodavanje, prikaz) vezane su za odabranu sezonu
        </span>
      </div>
    </div>
  );
};

export default AdminSeasonBanner;
