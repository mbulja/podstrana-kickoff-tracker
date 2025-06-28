
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Edit, Link, Save, X, Info } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';
import { useQuery } from '@tanstack/react-query';
import { apiClient, api } from '@/lib/api';

interface EditableMatchBoxProps {
  match: BracketMatch;
  onUpdate: (updatedMatch: BracketMatch) => void;
  isAdmin: boolean;
}

// Function to parse score and determine winner
const parseScore = (scoreStr: string | number): { displayScore: string; numericScore: number } => {
  if (typeof scoreStr === 'number') {
    return { displayScore: scoreStr.toString(), numericScore: scoreStr };
  }
  
  const str = scoreStr.toString().trim();
  if (!str) return { displayScore: '0', numericScore: 0 };
  
  // Handle penalty format like "5 (2)" - extract the first number
  const match = str.match(/^(\d+)/);
  const numericScore = match ? parseInt(match[1], 10) : 0;
  
  return { displayScore: str, numericScore };
};

// Function to determine winner based on scores
const determineWinner = (score1: string | number, score2: string | number): 'team1' | 'team2' | 'tie' => {
  const parsed1 = parseScore(score1);
  const parsed2 = parseScore(score2);
  
  if (parsed1.numericScore > parsed2.numericScore) return 'team1';
  if (parsed2.numericScore > parsed1.numericScore) return 'team2';
  return 'tie';
};

const EditableMatchBox: React.FC<EditableMatchBoxProps> = ({ match, onUpdate, isAdmin }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(match);

  // Get available matches to link
  const { data: availableMatches = [] } = useQuery({
    queryKey: ['available-matches'],
    queryFn: () => apiClient.get(api.admin.getAllMatches()),
    enabled: isEditing && isAdmin
  });

  const handleSave = () => {
    onUpdate(editData);
    setIsEditing(false);
  };

  const handleLinkMatch = (matchId: number) => {
    const linkedMatch = availableMatches.find((m: any) => m.match_id === matchId);
    if (linkedMatch) {
      console.log('Selected match data:', linkedMatch);
      
      // Extract team names from the teams array or use fallback from match data
      const team1Name = linkedMatch.teams?.[0] || linkedMatch.home_team_name || 'Team 1';
      const team2Name = linkedMatch.teams?.[1] || linkedMatch.away_team_name || 'Team 2';
      
      // Try to get scores if available (but these are just for display)
      const team1Score = linkedMatch.home_score || linkedMatch.team1_score || linkedMatch.score1 || 0;
      const team2Score = linkedMatch.away_score || linkedMatch.team2_score || linkedMatch.score2 || 0;
      
      setEditData({
        ...editData,
        linked_match_id: matchId,
        team_1_name: team1Name,
        team_2_name: team2Name,
        team_1_score: team1Score,
        team_2_score: team2Score,
        status: linkedMatch.status === 'završena' ? 'finished' as const : 'scheduled' as const
      });
    }
  };

  const getMatchDisplayText = (match: any) => {
    console.log('Available match object:', match);
    
    // Extract team names from the teams array
    const team1 = match.teams?.[0] || match.home_team_name || `Match ${match.match_id} Team 1`;
    const team2 = match.teams?.[1] || match.away_team_name || `Match ${match.match_id} Team 2`;
    
    const date = match.match_date ? new Date(match.match_date).toLocaleDateString() : 'No date';
    
    return `${team1} vs ${team2} - ${date}`;
  };

  const isEmpty = match.status === 'empty';
  
  // Determine winner for styling
  const winner = match.status === 'finished' ? determineWinner(match.team_1_score || 0, match.team_2_score || 0) : 'tie';

  if (isEmpty && !isAdmin) return null;

  return (
    <>
      <div 
        className={`bg-white rounded-lg shadow-md p-3 min-w-48 mb-4 transition-all duration-200 ${
          isAdmin ? 'cursor-pointer hover:shadow-lg hover:scale-105' : ''
        } ${isEmpty ? 'opacity-50 border-2 border-dashed border-gray-300' : ''}`}
        onClick={() => isAdmin && setIsEditing(true)}
      >
        {isEmpty ? (
          <div className="text-center text-gray-400 py-4">
            <Edit className="w-6 h-6 mx-auto mb-2" />
            <p className="text-sm">Click to add teams</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className={`flex justify-between items-center p-2 rounded ${
                winner === 'team1' ? 'bg-green-100 border-2 border-green-500' : 'bg-blue-50'
              }`}>
                <span className="text-sm font-medium truncate">{match.team_1_name || 'TBD'}</span>
                <span className="text-sm font-bold">{parseScore(match.team_1_score || 0).displayScore}</span>
              </div>
              <div className={`flex justify-between items-center p-2 rounded ${
                winner === 'team2' ? 'bg-green-100 border-2 border-green-500' : 'bg-red-50'
              }`}>
                <span className="text-sm font-medium truncate">{match.team_2_name || 'TBD'}</span>
                <span className="text-sm font-bold">{parseScore(match.team_2_score || 0).displayScore}</span>
              </div>
            </div>
            
            <div className="mt-2 flex justify-between items-center">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                match.status === 'finished' ? 'bg-green-500 text-white' :
                match.status === 'scheduled' ? 'bg-blue-500 text-white' : 
                'bg-gray-400 text-white'
              }`}>
                {match.status === 'finished' ? 'FINISHED' : 
                 match.status === 'scheduled' ? 'SCHEDULED' : 'TBD'}
              </span>
              {match.linked_match_id && (
                <div className="flex items-center">
                  <Link className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-green-600 ml-1">Linked</span>
                </div>
              )}
              {isAdmin && (
                <Edit className="w-4 h-4 text-gray-500" />
              )}
            </div>
          </>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Bracket Match (Display Only)</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Bracket Display Only</p>
                <p>These scores are for bracket visualization only and won't affect your live match management. Use the Live Match feature to control actual match scores. You can now enter penalty scores like "5 (2)" for matches that went to penalties.</p>
              </div>
            </div>

            {/* Link to existing match */}
            <div>
              <Label>Link to Existing Match (Optional)</Label>
              <Select onValueChange={(value) => handleLinkMatch(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a match to link..." />
                </SelectTrigger>
                <SelectContent>
                  {availableMatches.map((match: any) => (
                    <SelectItem key={match.match_id} value={match.match_id.toString()}>
                      {getMatchDisplayText(match)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Manual team entry */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Team 1 Name</Label>
                <Input 
                  value={editData.team_1_name || ''} 
                  onChange={(e) => setEditData({...editData, team_1_name: e.target.value})}
                  placeholder="Enter team name"
                />
              </div>
              <div>
                <Label>Team 1 Score (Display) - e.g. "5 (2)" for penalties</Label>
                <Input 
                  value={editData.team_1_score || ''} 
                  onChange={(e) => setEditData({...editData, team_1_score: e.target.value})}
                  placeholder="e.g. 2 or 5 (2)"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Team 2 Name</Label>
                <Input 
                  value={editData.team_2_name || ''} 
                  onChange={(e) => setEditData({...editData, team_2_name: e.target.value})}
                  placeholder="Enter team name"
                />
              </div>
              <div>
                <Label>Team 2 Score (Display) - e.g. "3 (4)" for penalties</Label>
                <Input 
                  value={editData.team_2_score || ''} 
                  onChange={(e) => setEditData({...editData, team_2_score: e.target.value})}
                  placeholder="e.g. 1 or 3 (4)"
                />
              </div>
            </div>

            <div>
              <Label>Match Status</Label>
              <Select 
                value={editData.status} 
                onValueChange={(value: 'empty' | 'scheduled' | 'finished') => 
                  setEditData({...editData, status: value})
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="empty">Empty</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="finished">Finished</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Bracket Display
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EditableMatchBox;
