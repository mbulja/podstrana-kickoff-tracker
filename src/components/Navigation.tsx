
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Trophy, Target, Users, Calendar, Award, Info, Crown, ChevronDown, FileText, Newspaper } from 'lucide-react';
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
    { to: '/bracket', label: 'Kostur', icon: Trophy },
    { to: '/news', label: 'Vijesti', icon: Newspaper },
    { to: '/regulations', label: 'Propozicije', icon: FileText },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isTournamentActive = () => tournamentItems.some(item => isActive(item.to));

  const linkClass = (active: boolean) =>
    `nav-link flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
      active
        ? 'text-blue-600 bg-blue-50 active'
        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
    }`;

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center py-4">
          <Link to="/" className="flex items-center space-x-3 mr-8">
            <img
              src={currentTournamentLogo ?? "/lovable-uploads/52f8444b-f3a9-4503-ad72-53415ca41647.png"}
              alt={`Podstrana ${selectedYear ?? ''} Logo`}
              className="h-20 w-auto object-contain max-w-[180px]"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6 flex-1">

            <Link to="/" className={linkClass(isActive('/'))}>
              <Trophy className="w-4 h-4" />
              <span>Naslovna</span>
            </Link>

            {/* Turnir dropdown */}
            <DropdownMenu onOpenChange={setIsTurnirOpen}>
              <DropdownMenuTrigger asChild>
                <button
                  className={`nav-link flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isTournamentActive()
                      ? 'text-blue-600 bg-blue-50 active'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <Trophy className="w-4 h-4" />
                  <span>Turnir</span>
                  <ChevronDown
                    className="w-4 h-4 transition-transform duration-200"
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

            <Link to="/sponsors" className={linkClass(isActive('/sponsors'))}>
              <Award className="w-4 h-4" />
              <span>Sponzori</span>
            </Link>

            <Link to="/winners" className={linkClass(isActive('/winners'))}>
              <Crown className="w-4 h-4" />
              <span>Hall of Fame</span>
            </Link>

            <Link to="/about" className={linkClass(isActive('/about'))}>
              <Info className="w-4 h-4" />
              <span>O turniru</span>
            </Link>
          </div>

          {/* Season selector — desktop (hidden on homepage) */}
          {tournaments.length > 1 && !isHomepage && (
            <div className="hidden lg:flex ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Sezona {selectedYear}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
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
                      {t.status === 'active' && <span className="ml-2 text-xs text-green-600">● aktivan</span>}
                      {t.status === 'completed' && <span className="ml-2 text-xs text-gray-400">završen</span>}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Mobile menu button */}
          <div className="lg:hidden ml-auto flex items-center gap-3">
            {tournaments.length > 1 && !isHomepage && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1 px-2 py-1 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold">
                    <Calendar className="w-3 h-3" />
                    <span>{selectedYear}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-white border border-gray-200 shadow-xl rounded-xl z-50 p-1
                    data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2
                    data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2
                    duration-150"
                >
                  {tournaments.map((t) => (
                    <DropdownMenuItem
                      key={t.year}
                      onClick={() => setSelectedYear(t.year)}
                      className={`text-sm cursor-pointer rounded-lg px-3 py-2 ${
                        t.year === selectedYear ? 'font-bold text-blue-600 bg-blue-50' : 'text-gray-700'
                      }`}
                    >
                      Sezona {t.year}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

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
            <div className="px-2 pt-2 pb-4 space-y-1 border-t border-gray-100">

              <Link
                to="/"
                className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium transition-colors duration-200 ${
                  isActive('/') ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsOpen(false)}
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
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 pt-1">
                {[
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
                    onClick={() => setIsOpen(false)}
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
  );
};

export default Navigation;
