
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Trophy, Shield } from 'lucide-react';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Top Scorers', path: '/top-scorers' },
    { name: 'Teams', path: '/teams' },
    { name: 'Bracket', path: '/bracket' },
    { name: 'Sponsors', path: '/sponsors' },
    { name: 'About Us', path: '/about' },
    { name: 'Past Winners', path: '/winners' },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center space-x-3">
            <img 
              src="/lovable-uploads/d1e3824f-1b3d-49b8-a397-6c8c1cde69b4.png" 
              alt="Podstrana 2025 Logo" 
              className="w-12 h-12"
            />
            <span className="text-xl font-bold text-tournament-blue">Podstrana 2025</span>
          </Link>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`font-medium transition-colors duration-200 ${
                  location.pathname === item.path
                    ? 'text-tournament-blue border-b-2 border-tournament-blue'
                    : 'text-gray-700 hover:text-tournament-blue'
                }`}
              >
                {item.name}
              </Link>
            ))}
            <Link
              to="/admin/login"
              className="flex items-center space-x-1 px-3 py-2 bg-tournament-blue text-white rounded-md hover:bg-tournament-blue-dark transition-colors"
            >
              <Shield className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-tournament-blue"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`block py-2 px-4 font-medium transition-colors duration-200 ${
                  location.pathname === item.path
                    ? 'text-tournament-blue bg-blue-50'
                    : 'text-gray-700 hover:text-tournament-blue hover:bg-gray-50'
                }`}
              >
                {item.name}
              </Link>
            ))}
            <Link
              to="/admin/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center space-x-2 py-2 px-4 font-medium text-tournament-blue hover:bg-blue-50"
            >
              <Shield className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
