
import React from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import NewsCarousel from '../components/NewsCarousel';
import TodayMatches from '../components/TodayMatches';
import { Calendar, Trophy, Users, Target } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-tournament-blue-light to-white">
      <Navigation />
      
      {/* Hero Section */}
      <section className="tournament-hero-gradient text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-col items-center mb-8">
            <img 
              src="/lovable-uploads/3eb3bc20-50d4-4f81-b75b-c5dfbd6d27e6.png" 
              alt="Podstrana 2025 Tournament Logo" 
              className="h-48 w-auto mb-6"
            />
          </div>
          <p className="text-xl max-w-2xl mx-auto">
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

      {/* Latest News */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Latest Tournament News</h2>
          <NewsCarousel />
        </div>
      </section>

      {/* Today's and Yesterday's Matches */}
      <section className="py-12 bg-tournament-gray">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Recent Matches</h2>
          <TodayMatches />
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 tournament-gradient text-white">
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

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-xl font-semibold mb-2">Podstrana 2025</h3>
          <p className="text-gray-400">Bringing the community together through football</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
