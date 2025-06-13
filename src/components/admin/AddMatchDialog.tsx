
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
  team1: string;
  team2: string;
  date: string;
  time: string;
  category_id: number;
  round_name: string;
}

const AddMatchDialog = ({ open, onClose }: AddMatchDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm<MatchFormData>();
  const selectedCategoryId = watch('category_id');

  // Fetch teams for the selected category
  const { data: teams = [] } = useQuery({
    queryKey: ['teams', selectedCategoryId],
    queryFn: () => selectedCategoryId ? apiClient.get(api.admin.getTeamsByCategory(selectedCategoryId)) : Promise.resolve([]),
    enabled: !!selectedCategoryId
  });

  const createMatchMutation = useMutation({
    mutationFn: (data: MatchFormData) =>
      apiClient.post(api.admin.createMatch(), {
        team1_name: data.team1,
        team2_name: data.team2,
        match_date: data.date,
        match_time: data.time,
        category_id: data.category_id, // Now including category_id
        round_name: data.round_name
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match created successfully"
      });
      reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create match",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: MatchFormData) => {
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
            <Label htmlFor="team1">Team 1</Label>
            <Select onValueChange={(value) => setValue('team1', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select first team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.name}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="team2">Team 2</Label>
            <Select onValueChange={(value) => setValue('team2', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select second team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.name}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              {...register('date', { required: true })}
            />
          </div>

          <div>
            <Label htmlFor="time">Time</Label>
            <Input
              id="time"
              type="time"
              {...register('time', { required: true })}
            />
          </div>

          <div>
            <Label htmlFor="round_name">Round Name</Label>
            <Input
              id="round_name"
              placeholder="e.g., Grupna faza, Četvrtfinale"
              {...register('round_name', { required: true })}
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
