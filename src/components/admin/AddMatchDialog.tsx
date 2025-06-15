
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useMatchCreation } from '@/hooks/useMatchCreation';
import MatchFormFields from './MatchFormFields';
import { MatchFormData } from '@/types/match';

interface AddMatchDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddMatchDialog = ({ open, onClose }: AddMatchDialogProps) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<MatchFormData>({
    defaultValues: {
      year: new Date().getFullYear(),
      duration: 30
    }
  });

  const createMatchMutation = useMatchCreation(() => {
    reset();
    onClose();
  });

  const onSubmit = (data: MatchFormData) => {
    console.log('=== FORM SUBMISSION DEBUG ===');
    console.log('Raw form data:', data);
    console.log('Duration from form:', data.duration);
    console.log('Duration type:', typeof data.duration);
    console.log('Form errors:', errors);
    console.log('=== END FORM SUBMISSION DEBUG ===');
    
    // Ensure all numeric fields are properly converted
    const formattedData: MatchFormData = {
      match_date: data.match_date,
      match_time: data.match_time,
      round_id: Number(data.round_id) || 1,
      year: Number(data.year) || new Date().getFullYear(),
      team1_id: Number(data.team1_id),
      team2_id: Number(data.team2_id),
      category_id: Number(data.category_id),
      duration: Number(data.duration) || 30
    };
    
    console.log('Formatted data being submitted:', formattedData);
    console.log('Formatted duration:', formattedData.duration, 'type:', typeof formattedData.duration);
    
    createMatchMutation.mutate(formattedData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Match</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <MatchFormFields 
            register={register}
            setValue={setValue}
            watch={watch}
          />

          {errors.duration && (
            <p className="text-red-500 text-sm">{errors.duration.message || "Duration is required"}</p>
          )}
          {errors.round_id && (
            <p className="text-red-500 text-sm">Round ID is required</p>
          )}
          {errors.category_id && (
            <p className="text-red-500 text-sm">Category is required</p>
          )}
          {errors.team1_id && (
            <p className="text-red-500 text-sm">Team 1 is required</p>
          )}
          {errors.team2_id && (
            <p className="text-red-500 text-sm">Team 2 is required</p>
          )}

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
