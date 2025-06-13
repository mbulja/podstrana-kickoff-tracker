import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { api, apiClient } from '@/lib/api';

interface AddMatchDialogProps {
  open: boolean;
  onClose: () => void;
}

interface MatchFormData {
  team1_id: number;
  team2_id: number;
  match_date: string;
  match_time: string;
  category_id: number;
  round_id: number;
  year: number;
  duration: number;
}

const AddMatchDialog = ({ open, onClose }: AddMatchDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm<MatchFormData>({
    defaultValues: {
      year: new Date().getFullYear(),
      duration: 40
    }
  });
  const selectedCategoryId = watch('category_id');

  // Use public API endpoint for teams
  const { data: teams = [] } = useQuery({
    queryKey: ['teams', selectedCategoryId],
    queryFn: () => selectedCategoryId ? apiClient.get(api.public.getTeams(selectedCategoryId)) : Promise.resolve([]),
    enabled: !!selectedCategoryId
  });

  const createMatchMutation = useMutation({
    mutationFn: (data: MatchFormData) => {
      console.log('Attempting to create match with endpoint:', `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/match`);
      // Try using /api/admin/match instead of /api/admin/matches
      return apiClient.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/match`, {
        match_date: data.match_date,
        match_time: data.match_time,
        round_id: data.round_id,
        year: data.year,
        team1_id: data.team1_id,
        team2_id: data.team2_id,
        category_id: data.category_id,
        duration: data.duration
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match created successfully"
      });
      reset();
      onClose();
    },
    onError: (error) => {
      console.error('Create match error:', error);
      toast({
        title: "Error", 
        description: "Failed to create match. Please check if the backend endpoint is configured correctly.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: MatchFormData) => {
    console.log('Submitting match data:', data);
    createMatchMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Match</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="category_id">Category</Label>
            <Select onValueChange={(value) => setValue('category_id', parseInt(value))}>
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

          <div>
            <Label htmlFor="team1_id">Team 1</Label>
            <Select onValueChange={(value) => setValue('team1_id', parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Select first team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.team_id.toString()}>
                    {team.team_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="team2_id">Team 2</Label>
            <Select onValueChange={(value) => setValue('team2_id', parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Select second team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.team_id.toString()}>
                    {team.team_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="match_date">Date</Label>
            <Input
              id="match_date"
              type="date"
              {...register('match_date', { required: true })}
            />
          </div>

          <div>
            <Label htmlFor="match_time">Time</Label>
            <Input
              id="match_time"
              type="time"
              {...register('match_time', { required: true })}
            />
          </div>

          <div>
            <Label htmlFor="duration">Match Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              min="20"
              max="120"
              placeholder="e.g., 40"
              {...register('duration', { required: true, valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="round_id">Round ID</Label>
            <Input
              id="round_id"
              type="number"
              placeholder="e.g., 1"
              {...register('round_id', { required: true, valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="year">Year</Label>
            <Input
              id="year"
              type="number"
              {...register('year', { required: true, valueAsNumber: true })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMatchMutation.isPending}>
              {createMatchMutation.isPending ? 'Creating...' : 'Create Match'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMatchDialog;
