
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, Plus, Edit, Trash2 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import BracketTree from '@/components/bracket/BracketTree';
import { generateBracketStructure, activateBracketMatches } from '@/utils/bracketGenerator';
import { BracketMatch } from '@/types/bracket';

const AdminBracket = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(1);
  const { data: categories = [] } = useCategories();

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Mock data - replace with real API calls
  const mockBracketData = (): BracketMatch[] => {
    const matches = generateBracketStructure(64);
    return activateBracketMatches(matches, 51).map((match, index) => {
      if (match.round === 1 && match.status === 'scheduled' && index < 6) {
        const isFinished = Math.random() > 0.5;
        return {
          ...match,
          team_1_name: `Team ${index * 2 + 1}`,
          team_2_name: `Team ${index * 2 + 2}`,
          team_1_score: Math.floor(Math.random() * 4),
          team_2_score: Math.floor(Math.random() * 4),
          status: isFinished ? 'finished' as const : 'scheduled' as const
        };
      }
      return match;
    });
  };

  const bracketMatches = mockBracketData();

  const handleMatchClick = (match: any) => {
    console.log('Admin editing match:', match);
    // Open match editing modal
  };

  const handleAddTeams = () => {
    console.log('Add teams to bracket');
    // Open team selection modal
  };

  const handleGenerateBracket = () => {
    console.log('Generate new bracket structure');
    // Generate bracket API call
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bracket Management</h1>
            <p className="text-gray-600 mt-2">Manage tournament brackets and match results</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAddTeams} variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Add Teams
            </Button>
            <Button onClick={handleGenerateBracket}>
              <Plus className="w-4 h-4 mr-2" />
              Generate Bracket
            </Button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-100 p-1 rounded-lg">
            {categories.map((category: any) => (
              <button
                key={category.category_id}
                onClick={() => setActiveCategory(category.category_id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.category_id
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Trophy className="w-4 h-4" />
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Admin Bracket Management */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>
                {categories.find((c: any) => c.category_id === activeCategory)?.name} Bracket
              </CardTitle>
              <Badge variant="outline">51 Teams Registered</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <BracketTree 
              matches={bracketMatches}
              onMatchClick={handleMatchClick}
              isAdmin={true}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminBracket;
