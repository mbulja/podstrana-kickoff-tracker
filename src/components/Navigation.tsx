
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Trophy, Target, Users, Calendar, Award, Info, Crown, ChevronDown, FileText, Newspaper, UserRound } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isTurnirOpen, setIsTurnirOpen] = useState(false);
  const location = useLocation();
  const { selectedYear, setSelectedYear, tournaments } = useTournamentSeason();
  const isHomepage = location.pathname === '/';
  const currentTournamentLogo = tournaments.find(t => t.year === selectedYear)?.logo_url ?? null;

  const navItems = [
    { to: '/', label: 'Naslovna', icon: Trophy },
    { to: '/sponsors', label: 'Sponzori', icon: Award },
    { to: '/winners', label: 'Hall of Fame', icon: Crown },
    { to: '/about', label: 'O turniru', icon: Info },
  ];

  const tournamentItems = [
    { to: '/matches', label: 'Utakmice', icon: Calendar },
    { to: '/top-scorers', label: 'Strijelci', icon: Target },
    { to: '/teams', label: 'Ekipe', icon: Users },
    { to: '/players', label: 'Igrači', icon: UserRound },
    { to: '/news', label: 'Vijesti', icon: Newspaper },
    { to: '/regulations', label: 'Propozicije', icon: FileText },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const resetToActiveYear = () => {
    const active = tournaments.find(t => t.status === 'active')?.year ?? tournaments[0]?.year;
    if (active) setSelectedYear(active);
  };

  const isTournamentActive = () => tournamentItems.some(item => isActive(item.to));

  const linkClass = (active: boolean) =>
    `nav-link flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 ${
      active
        ? 'text-blue-600 bg-blue-50/80 active'
        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50/80'
    }`;

  return (
    <>
    <div className="fixed top-0 left-0 right-0 z-50 flex lg:justify-center lg:pt-4 lg:px-3 pointer-events-none">
    <nav className="w-full lg:w-auto bg-white/80 lg:bg-white/60 backdrop-blur-xl shadow-lg lg:shadow-xl rounded-none lg:rounded-2xl border-b lg:border border-white/40 pointer-events-auto">
      <div className="px-4">
        <div className="flex items-center py-2 gap-1">
          <Link to="/" className="flex items-center mr-5">
            <img
              src={currentTournamentLogo ?? "/lovable-uploads/52f8444b-f3a9-4503-ad72-53415ca41647.png"}
              alt={`Podstrana ${selectedYear ?? ''} Logo`}
              className="h-10 w-auto object-contain max-w-[100px]"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1 flex-1">

            <Link to="/" onClick={resetToActiveYear} className={linkClass(isActive('/'))}>
              <span>Naslovna</span>
            </Link>

            {/* Turnir dropdown */}
            <DropdownMenu onOpenChange={setIsTurnirOpen}>
              <DropdownMenuTrigger asChild>
                <button
                  className={`nav-link flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 ${
                    isTournamentActive()
                      ? 'text-blue-600 bg-blue-50/80 active'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50/80'
                  }`}
                >
                  <span>Turnir</span>
                  <ChevronDown
                    className="w-3 h-3 transition-transform duration-200"
                    style={{ transform: isTurnirOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="bg-white border border-gray-200 shadow-xl rounded-xl z-50 p-1
                  data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2
                  data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2
                  duration-150"
              >
                {tournamentItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.to);
                  return (
                    <DropdownMenuItem key={item.to} asChild>
                      <Link
                        to={item.to}
                        onClick={resetToActiveYear}
                        className={`flex items-center space-x-2 px-3 py-2.5 text-sm rounded-lg transition-colors duration-150 w-full ${
                          active
                            ? 'text-blue-600 bg-blue-50 font-semibold'
                            : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                        {active && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500" />
                        )}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link to="/bracket" onClick={resetToActiveYear} className={linkClass(isActive('/bracket'))}>
              <span>Kostur</span>
            </Link>

            <Link to="/sponsors" onClick={resetToActiveYear} className={linkClass(isActive('/sponsors'))}>
              <span>Sponzori</span>
            </Link>

            <Link to="/winners" onClick={resetToActiveYear} className={linkClass(isActive('/winners'))}>
              <span>Hall of Fame</span>
            </Link>

            <Link to="/about" onClick={resetToActiveYear} className={linkClass(isActive('/about'))}>
              <span>O turniru</span>
            </Link>
          </div>


          {/* Mobile menu button */}
          <div className="lg:hidden ml-auto flex items-center gap-3">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-blue-600 focus:outline-none transition-colors duration-200"
            >
              <div className="relative w-6 h-6">
                <Menu
                  className={`w-6 h-6 absolute inset-0 transition-all duration-200 ${
                    isOpen ? 'opacity-0 rotate-90' : 'opacity-100 rotate-0'
                  }`}
                />
                <X
                  className={`w-6 h-6 absolute inset-0 transition-all duration-200 ${
                    isOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden nav-slide-down">
            <div className="px-2 pt-2 pb-4 space-y-1 border-t border-gray-100/80">

              <Link
                to="/"
                className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium transition-colors duration-200 ${
                  isActive('/') ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                }`}
                onClick={() => { resetToActiveYear(); setIsOpen(false); }}
              >
                <Trophy className="w-5 h-5" />
                <span>Naslovna</span>
              </Link>

              {/* Mobile Tournament Items */}
              <div className="pt-1">
                <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Turnir
                </div>
                {tournamentItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium transition-colors duration-200 ml-2 ${
                        isActive(item.to)
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                      }`}
                      onClick={() => { resetToActiveYear(); setIsOpen(false); }}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 pt-1">
                {[
                  { to: '/bracket', label: 'Kostur', icon: Trophy },
                  { to: '/sponsors', label: 'Sponzori', icon: Award },
                  { to: '/winners', label: 'Hall of Fame', icon: Crown },
                  { to: '/about', label: 'O turniru', icon: Info },
                ].map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium transition-colors duration-200 ${
                      isActive(to)
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                    onClick={() => { resetToActiveYear(); setIsOpen(false); }}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
    </div>
    {!isHomepage && <div className="h-16 lg:h-20" />}
    </>
  );
};

export default Navigation;
