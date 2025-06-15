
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
      duration: 40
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
    console.log('Form errors:', errors);
    console.log('=== END FORM SUBMISSION DEBUG ===');
    
    // Ensure duration is a number
    const formattedData = {
      ...data,
      duration: Number(data.duration)
    };
    
    console.log('Formatted data being submitted:', formattedData);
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
            <p className="text-red-500 text-sm">Duration is required and must be between 20-120 minutes</p>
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
