
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import NewsCarousel from '../components/NewsCarousel';
import TodayMatches from '../components/TodayMatches';
import { Calendar, Trophy, Users, Target, Facebook, Instagram } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';

const Index = () => {
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();

  // Fetch all teams to get the total count
  const { data: allTeams = [] } = useQuery({
    queryKey: ['teams', 'all'],
    queryFn: async () => {
      const allTeamsData = [];
      for (const category of categories) {
        const categoryTeams = await apiClient.get(api.public.getTeams(category.category_id));
        allTeamsData.push(...categoryTeams);
      }
      return allTeamsData;
    },
    enabled: categories.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Function to determine if we should use "Ekipa" or "Ekipe" based on the last digit
  const getTeamLabel = (count: number) => {
    const lastDigit = count % 10;
    if ([1, 5, 6, 7, 8, 9, 0].includes(lastDigit)) {
      return 'Ekipa';
    } else if ([2, 3, 4].includes(lastDigit)) {
      return 'Ekipe';
    }
    return 'Ekipa'; // fallback
  };

  // Navigation handlers
  const handleCategoriesClick = () => {
    navigate('/matches');
  };

  const handleTeamsClick = () => {
    navigate('/teams');
  };

  const handleLiveResultsClick = () => {
    // Scroll to "Nedavne utakmice" section on the current page
    const element = document.querySelector('[data-section="recent-matches"]');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />
      
      {/* Hero Section with enhanced shadows and gradients */}
      <section className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 max-w-4xl mx-auto shadow-2xl border border-white/20">
            <h1 className="text-6xl font-bold mb-6 drop-shadow-lg">Podstrana 2025</h1>
            <p className="text-xl max-w-2xl mx-auto mb-8 drop-shadow-md">
              Pratite svaki gol uživo i osjetite čaroliju turnira — čak i ako niste tu, iz udobnosti svoje fotelje!
            </p>
            <div className="flex justify-center gap-4 sm:gap-8 mt-8 flex-wrap">
              <div 
                onClick={handleCategoriesClick}
                className="text-center bg-gradient-to-br from-blue-600/50 to-blue-700/60 rounded-2xl p-4 backdrop-blur-sm shadow-lg border border-blue-400/50 min-w-[120px] cursor-pointer hover:scale-105 transition-transform duration-200"
              >
                <Trophy className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-3 drop-shadow-md" />
                <span className="text-sm sm:text-lg font-semibold block">{categories.length} Kategorije</span>
              </div>
              <div 
                onClick={handleTeamsClick}
                className="text-center bg-gradient-to-br from-green-600/50 to-green-700/60 rounded-2xl p-4 backdrop-blur-sm shadow-lg border border-green-400/50 min-w-[120px] cursor-pointer hover:scale-105 transition-transform duration-200"
              >
                <Users className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-3 drop-shadow-md" />
                <span className="text-sm sm:text-lg font-semibold block">{allTeams.length} {getTeamLabel(allTeams.length)}</span>
              </div>
              <div 
                onClick={handleLiveResultsClick}
                className="text-center bg-gradient-to-br from-red-600/50 to-red-700/60 rounded-2xl p-4 backdrop-blur-sm shadow-lg border border-red-400/50 min-w-[120px] cursor-pointer hover:scale-105 transition-transform duration-200"
              >
                <Target className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-3 drop-shadow-md" />
                <span className="text-sm sm:text-lg font-semibold block">Uživo rezultati</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News with enhanced shadows */}
      <section className="py-16 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4 drop-shadow-sm">Najnovije vijesti turnira</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto rounded-full shadow-sm"></div>
          </div>
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
            <NewsCarousel />
          </div>
        </div>
      </section>

      {/* Today's and Yesterday's Matches with enhanced styling */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50 relative" data-section="recent-matches">
        <div className="absolute inset-0 bg-white/30"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4 drop-shadow-sm">Nedavne utakmice</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-600 mx-auto rounded-full shadow-sm"></div>
          </div>
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
            <TodayMatches />
          </div>
        </div>
      </section>

      {/* Quick Links with neutral colors instead of purple */}
      <section className="py-16 bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 drop-shadow-lg">Istražite turnir</h2>
            <div className="w-24 h-1 bg-white/50 mx-auto rounded-full shadow-sm"></div>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <Link to="/bracket" className="group bg-white/15 backdrop-blur-md rounded-2xl p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                <Trophy className="w-12 h-12 mx-auto drop-shadow-md" />
              </div>
              <h3 className="text-xl font-bold mb-3 drop-shadow-md">Kostur</h3>
              <p className="drop-shadow-sm">Pogledajte potpunu strukturu turnira</p>
            </Link>
            <Link to="/top-scorers" className="group bg-white/15 backdrop-blur-md rounded-2xl p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                <Target className="w-12 h-12 mx-auto drop-shadow-md" />
              </div>
              <h3 className="text-xl font-bold mb-3 drop-shadow-md">Strijelci</h3>
              <p className="drop-shadow-sm">Pogledajte koji igrači predvode po golovima</p>
            </Link>
            <Link to="/teams" className="group bg-white/15 backdrop-blur-md rounded-2xl p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                <Users className="w-12 h-12 mx-auto drop-shadow-md" />
              </div>
              <h3 className="text-xl font-bold mb-3 drop-shadow-md">Ekipe</h3>
              <p className="drop-shadow-sm">Pregledajte sve registrirane timove</p>
            </Link>
            <Link to="/sponsors" className="group bg-white/15 backdrop-blur-md rounded-2xl p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                <Calendar className="w-12 h-12 mx-auto drop-shadow-md" />
              </div>
              <h3 className="text-xl font-bold mb-3 drop-shadow-md">Sponzori</h3>
              <p className="drop-shadow-sm">Upoznajte naše turnirske partnere</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced Footer with neutral colors */}
      <footer className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-4 drop-shadow-md">Podstrana 2025</h3>
            <p className="text-gray-300 mb-6 drop-shadow-sm">Spajamo zajednicu kroz nogomet</p>
            
            {/* Social Media Links */}
            <div className="flex justify-center gap-6 mb-8">
              <a 
                href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group bg-blue-600 hover:bg-blue-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <Facebook className="w-6 h-6 group-hover:drop-shadow-md" />
              </a>
              <a 
                href="https://www.instagram.com/malonogometni_turnir_podstrana/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <Instagram className="w-6 h-6 group-hover:drop-shadow-md" />
              </a>
              <a 
                href="https://www.tiktok.com/@malonogometni.tur" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group bg-slate-800 hover:bg-slate-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                </svg>
              </a>
            </div>
            
            <div className="text-sm text-gray-400 border-t border-gray-600 pt-6">
              <p>&copy; 2025 Malonogometni Turnir Podstrana. Sva prava pridržana.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
