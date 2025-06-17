
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Edit, Link, Save, X } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';
import { useQuery } from '@tanstack/react-query';
import { apiClient, api } from '@/lib/api';

interface EditableMatchBoxProps {
  match: BracketMatch;
  onUpdate: (updatedMatch: BracketMatch) => void;
  isAdmin: boolean;
}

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
      console.log('Selected match data:', linkedMatch); // Debug log to see what fields are available
      
      // Try to get team names from various possible field combinations
      const team1Name = linkedMatch.home_team_name || 
                       linkedMatch.team1_name || 
                       linkedMatch.home_team || 
                       linkedMatch.team_1_name ||
                       linkedMatch.homeTeam ||
                       linkedMatch.teamA ||
                       'Team 1';
                       
      const team2Name = linkedMatch.away_team_name || 
                       linkedMatch.team2_name || 
                       linkedMatch.away_team || 
                       linkedMatch.team_2_name ||
                       linkedMatch.awayTeam ||
                       linkedMatch.teamB ||
                       'Team 2';
                       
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
    console.log('Available match object:', match); // Debug log
    
    // Try to get team names from various possible field combinations
    const team1 = match.home_team_name || 
                 match.team1_name || 
                 match.home_team || 
                 match.team_1_name ||
                 match.homeTeam ||
                 match.teamA ||
                 `Match ${match.match_id} Team 1`;
                 
    const team2 = match.away_team_name || 
                 match.team2_name || 
                 match.away_team || 
                 match.team_2_name ||
                 match.awayTeam ||
                 match.teamB ||
                 `Match ${match.match_id} Team 2`;
    
    const date = match.match_date ? new Date(match.match_date).toLocaleDateString() : 'No date';
    
    return `${team1} vs ${team2} - ${date}`;
  };

  const isEmpty = match.status === 'empty';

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
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm font-medium truncate">{match.team_1_name || 'TBD'}</span>
                <span className="text-sm font-bold">{match.team_1_score || 0}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-sm font-medium truncate">{match.team_2_name || 'TBD'}</span>
                <span className="text-sm font-bold">{match.team_2_score || 0}</span>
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
            <DialogTitle>Edit Match</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Debug info */}
            {availableMatches.length > 0 && (
              <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded">
                Debug: Found {availableMatches.length} matches. Check console for field names.
              </div>
            )}
            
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
                <Label>Team 1 Score</Label>
                <Input 
                  type="number" 
                  value={editData.team_1_score || 0} 
                  onChange={(e) => setEditData({...editData, team_1_score: parseInt(e.target.value) || 0})}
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
                <Label>Team 2 Score</Label>
                <Input 
                  type="number" 
                  value={editData.team_2_score || 0} 
                  onChange={(e) => setEditData({...editData, team_2_score: parseInt(e.target.value) || 0})}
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
                Save Match
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EditableMatchBox;
