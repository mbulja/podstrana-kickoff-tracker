
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';

interface Player {
  player_id: number;
  first_name: string;
  last_name: string;
  birth_date: string;
  team_id?: number;
}

interface PlayerFormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  team_id?: number;
}

interface PlayerDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PlayerFormData) => void;
  player?: Player;
  isLoading?: boolean;
}

const PlayerDialog = ({ open, onClose, onSubmit, player, isLoading }: PlayerDialogProps) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<PlayerFormData>({
    defaultValues: {
      first_name: player?.first_name || '',
      last_name: player?.last_name || '',
      birth_date: player?.birth_date ? player.birth_date.split('T')[0] : '',
      team_id: player?.team_id
    }
  });

  const { data: teamsResponse = null } = useQuery({
    queryKey: ['teams'],
    queryFn: () => apiClient.get('/api/public/teams'),
  });

  const teams = teamsResponse?.data || [];

  React.useEffect(() => {
    if (player) {
      reset({
        first_name: player.first_name,
        last_name: player.last_name,
        birth_date: player.birth_date ? player.birth_date.split('T')[0] : '',
        team_id: player.team_id
      });
    } else {
      reset({
        first_name: '',
        last_name: '',
        birth_date: '',
        team_id: undefined
      });
    }
  }, [player, reset]);

  const handleFormSubmit = (data: PlayerFormData) => {
    onSubmit(data);
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {player ? 'Edit Player' : 'Add New Player'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="first_name">First Name</Label>
            <Input
              id="first_name"
              {...register('first_name', { required: 'First name is required' })}
              placeholder="Enter first name"
            />
            {errors.first_name && (
              <p className="text-sm text-red-600">{errors.first_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="last_name">Last Name</Label>
            <Input
              id="last_name"
              {...register('last_name', { required: 'Last name is required' })}
              placeholder="Enter last name"
            />
            {errors.last_name && (
              <p className="text-sm text-red-600">{errors.last_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="birth_date">Birth Date</Label>
            <Input
              id="birth_date"
              type="date"
              {...register('birth_date', { required: 'Birth date is required' })}
            />
            {errors.birth_date && (
              <p className="text-sm text-red-600">{errors.birth_date.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="team_id">Team (Optional)</Label>
            <Select
              value={watch('team_id')?.toString() || ''}
              onValueChange={(value) => setValue('team_id', value ? Number(value) : undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No team</SelectItem>
                {teams.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.team_id.toString()}>
                    {team.team_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : player ? 'Update' : 'Add'} Player
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PlayerDialog;
