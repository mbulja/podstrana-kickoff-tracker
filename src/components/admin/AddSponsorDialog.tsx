
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';

interface SponsorFormData {
  name: string;
  description: string;
  logo_url: string;
  website_url: string;
  tier: 'gold' | 'silver' | 'bronze';
}

interface AddSponsorDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddSponsorDialog = ({ open, onClose }: AddSponsorDialogProps) => {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<SponsorFormData>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createSponsorMutation = useMutation({
    mutationFn: (data: SponsorFormData) =>
      apiClient.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/sponsors`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-sponsors'] });
      toast({
        title: "Success",
        description: "Sponsor created successfully"
      });
      reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create sponsor",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: SponsorFormData) => {
    createSponsorMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Sponsor</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Sponsor Name</Label>
            <Input
              id="name"
              {...register('name', { required: 'Name is required' })}
              placeholder="Company Name"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="tier">Sponsor Tier</Label>
            <Select onValueChange={(value) => setValue('tier', value as 'gold' | 'silver' | 'bronze')}>
              <SelectTrigger>
                <SelectValue placeholder="Select tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="logo_url">Logo URL</Label>
            <Input
              id="logo_url"
              {...register('logo_url')}
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div>
            <Label htmlFor="website_url">Website URL</Label>
            <Input
              id="website_url"
              {...register('website_url')}
              placeholder="https://example.com"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Brief description of the sponsor..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createSponsorMutation.isPending}>
              {createSponsorMutation.isPending ? 'Creating...' : 'Create Sponsor'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSponsorDialog;
