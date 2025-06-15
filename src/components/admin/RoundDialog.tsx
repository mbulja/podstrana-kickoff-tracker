
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Round {
  round_id: number;
  round_name: string;
}

interface RoundFormData {
  round_name: string;
}

interface RoundDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: RoundFormData) => void;
  round?: Round;
  isLoading?: boolean;
}

const RoundDialog = ({ open, onClose, onSubmit, round, isLoading }: RoundDialogProps) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RoundFormData>({
    defaultValues: {
      round_name: round?.round_name || ''
    }
  });

  React.useEffect(() => {
    if (round) {
      reset({ round_name: round.round_name });
    } else {
      reset({ round_name: '' });
    }
  }, [round, reset]);

  const handleFormSubmit = (data: RoundFormData) => {
    onSubmit(data);
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {round ? 'Edit Round' : 'Add New Round'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="round_name">Round Name</Label>
            <Input
              id="round_name"
              {...register('round_name', { required: 'Round name is required' })}
              placeholder="Enter round name"
            />
            {errors.round_name && (
              <p className="text-sm text-red-600">{errors.round_name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : round ? 'Update' : 'Add'} Round
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RoundDialog;
