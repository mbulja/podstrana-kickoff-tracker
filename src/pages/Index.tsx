
import React from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import NewsCarousel from '../components/NewsCarousel';
import MatchesList from '../components/MatchesList';
import TournamentBracket from '../components/TournamentBracket';
import { Calendar, Trophy, Users, Target } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Small Football Tournament</h1>
          <h2 className="text-3xl font-semibold mb-6">Podstrana 2025</h2>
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
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Recent Matches</h2>
          <MatchesList />
        </div>
      </section>

      {/* Tournament Bracket */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Tournament Brackets</h2>
          <TournamentBracket />
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 bg-blue-600 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Explore Tournament</h2>
          <div className="grid md:grid-cols-4 gap-6">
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
              <Trophy className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Sponsors</h3>
              <p>Meet our tournament supporters</p>
            </Link>
            <Link to="/winners" className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
              <Calendar className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Past Winners</h3>
              <p>Tournament history and champions</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-xl font-semibold mb-2">Small Football Tournament Podstrana 2025</h3>
          <p className="text-gray-400">Bringing the community together through football</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
