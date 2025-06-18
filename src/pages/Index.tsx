
import React from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import NewsCarousel from '../components/NewsCarousel';
import TodayMatches from '../components/TodayMatches';
import { Calendar, Trophy, Users, Target, Facebook, Instagram } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="mb-6">
            <img 
              src="/lovable-uploads/0246e1b2-3bea-4179-9b09-5b6df2340d65.png" 
              alt="Podstrana 2025 Tournament Logo" 
              className="mx-auto h-32 w-auto drop-shadow-2xl"
            />
          </div>
          <p className="text-xl max-w-2xl mx-auto mb-8">
            Follow the most exciting local football tournament with live updates, 
            match results, and tournament brackets for all three categories
          </p>
          <div className="flex justify-center gap-6 mt-8">
            <div className="text-center">
              <Trophy className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm">3 Categories</span>
            </div>
            <div className="text-center">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm">24 Teams</span>
            </div>
            <div className="text-center">
              <Target className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm">Live Scores</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tournament Highlights Section */}
      <section className="py-12 bg-gradient-to-r from-gray-100 to-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Tournament Highlights</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Prize Info Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300">
              <img 
                src="/lovable-uploads/7bebd33b-abdd-4e4f-9d61-eb8c11aa6f67.png" 
                alt="Tournament Prizes and Information" 
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Prize Information</h3>
                <p className="text-gray-600">Tournament details, prizes, and contact information</p>
              </div>
            </div>

            {/* Veterans Category Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300">
              <img 
                src="/lovable-uploads/9c6acad0-93d9-4695-8b37-a25159f07b10.png" 
                alt="Veterans Category" 
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Veterans Category</h3>
                <p className="text-gray-600">Celebrating the experience and passion of veteran players</p>
              </div>
            </div>

            {/* Prize Fund Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300 md:col-span-2 lg:col-span-1">
              <img 
                src="/lovable-uploads/9b03640e-3bce-4734-8bf8-a6df9f233dfa.png" 
                alt="10,000€ Prize Fund" 
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">10,000€ Prize Fund</h3>
                <p className="text-gray-600">4 days until registration closes!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Latest Tournament News</h2>
          <NewsCarousel />
        </div>
      </section>

      {/* Today's and Yesterday's Matches */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Recent Matches</h2>
          <TodayMatches />
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 bg-blue-600 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Explore Tournament</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <Link to="/bracket" className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
              <Trophy className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Tournament Bracket</h3>
              <p>View complete tournament structure</p>
            </Link>
            <Link to="/top-scorers" className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
              <Target className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Top Scorers</h3>
              <p>See who's leading the goal charts</p>
            </Link>
            <Link to="/teams" className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
              <Users className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Teams</h3>
              <p>Browse all registered teams</p>
            </Link>
            <Link to="/sponsors" className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
              <Calendar className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Sponsors</h3>
              <p>Meet our tournament supporters</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="py-8 bg-gray-800 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-xl font-semibold mb-4">Follow Us</h3>
          <div className="flex justify-center gap-6 mb-4">
            <a 
              href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 p-3 rounded-full transition-colors duration-200"
            >
              <Facebook className="w-6 h-6" />
            </a>
            <a 
              href="https://www.instagram.com/malonogometni_turnir_podstrana/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-pink-600 hover:bg-pink-700 p-3 rounded-full transition-colors duration-200"
            >
              <Instagram className="w-6 h-6" />
            </a>
            <a 
              href="https://www.tiktok.com/@malonogometni.tur"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black hover:bg-gray-900 p-3 rounded-full transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </a>
          </div>
          <p className="text-gray-400 text-sm">Stay updated with the latest tournament news and highlights</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-4">
            <img 
              src="/lovable-uploads/0246e1b2-3bea-4179-9b09-5b6df2340d65.png" 
              alt="Podstrana 2025" 
              className="mx-auto h-16 w-auto opacity-80"
            />
          </div>
          <h3 className="text-xl font-semibold mb-2">Malonogometni Turnir Podstrana 2025</h3>
          <p className="text-gray-400">Bringing the community together through football</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
