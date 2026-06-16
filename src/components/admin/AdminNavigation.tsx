
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Trophy,
  LogOut,
  Shield,
  Tags,
  Circle,
  Building,
  Newspaper,
  FolderOpen,
  Target
} from 'lucide-react';

const AdminNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Matches', path: '/admin/matches', icon: Calendar },
    { name: 'Teams', path: '/admin/teams', icon: Users },
    { name: 'Players', path: '/admin/players', icon: Trophy },
    { name: 'Categories', path: '/admin/categories', icon: Tags },
    { name: 'Rounds', path: '/admin/rounds', icon: Circle },
    { name: 'Bracket', path: '/admin/bracket', icon: Trophy },
    { name: 'Sponsors', path: '/admin/sponsors', icon: Building },
    { name: 'News', path: '/admin/news', icon: Newspaper },
    { name: 'Sezone', path: '/admin/seasons', icon: FolderOpen },
    { name: 'Strijelci', path: '/admin/scorer-tiebreaks', icon: Target },
    { name: 'Nagrade', path: '/admin/awards', icon: Trophy },
    { name: 'Hall of Fame', path: '/admin/hall-of-fame', icon: Trophy }
  ];

  return (
    <nav className="bg-white shadow-lg border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/admin" className="flex items-center space-x-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-800">Admin Panel</span>
          </Link>
          
          <div className="hidden md:flex overflow-x-auto gap-x-4 gap-y-1 flex-wrap max-w-[70vw]">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1 font-medium text-xs transition-colors duration-200 whitespace-nowrap ${
                    location.pathname === item.path
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  <IconComponent className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavigation;
