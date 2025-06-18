import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, Plus, Save, Download } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import BracketTree from '@/components/bracket/BracketTree';
import { generateBracketStructure, activateBracketMatches, getTeamCountByCategory } from '@/utils/bracketGenerator';
import { useBracketManagement } from '@/hooks/useBracketManagement';
import { BracketMatch } from '@/types/bracket';

const AdminBracket = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(1);
  const { data: categories = [] } = useCategories();
  
  const { 
    bracketData, 
    isLoading, 
    saveBracket, 
    updateMatch, 
    isSaving 
  } = useBracketManagement(activeCategory);

  const [currentBracket, setCurrentBracket] = useState<BracketMatch[]>([]);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Initialize bracket if empty
  useEffect(() => {
    if (!isLoading && (!bracketData || bracketData.length === 0)) {
      const currentCategory = categories.find(c => c.category_id === activeCategory);
      const categoryName = currentCategory?.name || '';
      const teamCount = getTeamCountByCategory(categoryName);
      
      console.log(`Creating new bracket for category: ${categoryName} with ${teamCount} teams`);
      
      const newBracket = generateBracketStructure(teamCount, categoryName);
      const activatedBracket = activateBracketMatches(newBracket, teamCount);
      setCurrentBracket(activatedBracket);
    } else {
      setCurrentBracket(bracketData);
    }
  }, [bracketData, isLoading, categories, activeCategory]);

  const handleMatchUpdate = (updatedMatch: BracketMatch) => {
    const updatedBracket = currentBracket.map(match => 
      match.position_1 === updatedMatch.position_1 && 
      match.position_2 === updatedMatch.position_2 
        ? updatedMatch 
        : match
    );
    setCurrentBracket(updatedBracket);
    updateMatch(updatedMatch);
  };

  const handleSaveBracket = () => {
    const categoryName = categories.find(c => c.category_id === activeCategory)?.name || 'Tournament';
    saveBracket({
      bracket_name: `${categoryName} Bracket`,
      bracket_data: currentBracket
    });
  };

  const handleGenerateNewBracket = () => {
    const currentCategory = categories.find(c => c.category_id === activeCategory);
    const categoryName = currentCategory?.name || '';
    const teamCount = getTeamCountByCategory(categoryName);
    
    console.log(`Generating new bracket for category: ${categoryName} with ${teamCount} teams`);
    
    const newBracket = generateBracketStructure(teamCount, categoryName);
    const activatedBracket = activateBracketMatches(newBracket, teamCount);
    setCurrentBracket(activatedBracket);
  };

  const exportBracketData = () => {
    const dataStr = JSON.stringify(currentBracket, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `bracket-${activeCategory}-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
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
            <Button variant="outline" onClick={exportBracketData}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={handleGenerateNewBracket}>
              <Plus className="w-4 h-4 mr-2" />
              New Bracket
            </Button>
            <Button onClick={handleSaveBracket} disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Bracket'}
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
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {currentBracket.filter(m => m.status !== 'empty').length} Active Matches
                </Badge>
                <Badge variant="secondary">
                  Click any box to edit
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading bracket...</div>
            ) : (
              <BracketTree 
                matches={currentBracket}
                onMatchUpdate={handleMatchUpdate}
                isAdmin={true}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminBracket;
