
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface AddMatchDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddMatchDialog = ({ open, onClose }: AddMatchDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    match_date: '',
    match_time: '',
    round_id: '',
    year: new Date().getFullYear(),
    team1_id: '',
    team2_id: '',
    category_id: ''
  });

  // Get teams for selected category
  const { data: teams } = useQuery({
    queryKey: ['teams', formData.category_id],
    queryFn: () => formData.category_id ? apiClient.get(api.public.getTeams(parseInt(formData.category_id))) : Promise.resolve([]),
    enabled: !!formData.category_id
  });

  const addMatchMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addMatch(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match added successfully"
      });
      onClose();
      setFormData({
        match_date: '',
        match_time: '',
        round_id: '',
        year: new Date().getFullYear(),
        team1_id: '',
        team2_id: '',
        category_id: ''
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add match",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.team1_id || !formData.team2_id || formData.team1_id === formData.team2_id) {
      toast({
        title: "Error",
        description: "Please select two different teams",
        variant: "destructive"
      });
      return;
    }

    addMatchMutation.mutate({
      match_date: formData.match_date,
      match_time: formData.match_time,
      round_id: parseInt(formData.round_id) || 1, // Default round
      year: formData.year,
      team1_id: parseInt(formData.team1_id),
      team2_id: parseInt(formData.team2_id)
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Match</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="match_date">Match Date</Label>
            <Input
              id="match_date"
              type="date"
              value={formData.match_date}
              onChange={(e) => setFormData(prev => ({ ...prev, match_date: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="match_time">Match Time</Label>
            <Input
              id="match_time"
              type="time"
              value={formData.match_time}
              onChange={(e) => setFormData(prev => ({ ...prev, match_time: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select 
              value={formData.category_id} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value, team1_id: '', team2_id: '' }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Seniors</SelectItem>
                <SelectItem value="2">Veterans</SelectItem>
                <SelectItem value="3">War Veterans</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.category_id && (
            <>
              <div className="space-y-2">
                <Label htmlFor="team1">Team 1</Label>
                <Select 
                  value={formData.team1_id} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, team1_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select first team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams?.map((team: any) => (
                      <SelectItem key={team.team_id} value={team.team_id.toString()}>
                        {team.team_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="team2">Team 2</Label>
                <Select 
                  value={formData.team2_id} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, team2_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select second team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams?.filter((team: any) => team.team_id.toString() !== formData.team1_id)
                      .map((team: any) => (
                        <SelectItem key={team.team_id} value={team.team_id.toString()}>
                          {team.team_name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={addMatchMutation.isPending || !formData.team1_id || !formData.team2_id}
            >
              {addMatchMutation.isPending ? 'Adding...' : 'Add Match'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMatchDialog;
