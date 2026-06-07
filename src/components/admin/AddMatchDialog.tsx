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
  defaultYear?: number;
}

const AddMatchDialog = ({ open, onClose, defaultYear }: AddMatchDialogProps) => {
  const year = defaultYear ?? new Date().getFullYear();

  const { register, handleSubmit, reset, setValue, watch } = useForm<MatchFormData>({
    defaultValues: {
      year,
      duration: 25,
    },
  });

  const createMatchMutation = useMatchCreation(() => {
    reset();
    onClose();
  });

  const onSubmit = (data: MatchFormData) => {
    createMatchMutation.mutate({
      match_date: data.match_date || null as any,
      match_time: data.match_time || null as any,
      round_id: Number(data.round_id) || 1,
      year: Number(data.year) || year,
      team1_id: Number(data.team1_id),
      team2_id: Number(data.team2_id),
      category_id: Number(data.category_id),
      duration: Number(data.duration) || 25,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Dodaj utakmicu — sezona {year}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <MatchFormFields
            register={register}
            setValue={setValue}
            watch={watch}
            year={year}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Odustani</Button>
            <Button type="submit" disabled={createMatchMutation.isPending}>
              {createMatchMutation.isPending ? 'Kreiranje...' : 'Kreiraj utakmicu'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMatchDialog;
