
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';

interface SponsorFormData {
  name: string;
  logo_url: string;
}

interface AddSponsorDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddSponsorDialog = ({ open, onClose }: AddSponsorDialogProps) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<SponsorFormData>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createSponsorMutation = useMutation({
    mutationFn: (data: SponsorFormData) => {
      // Add default values for the fields not in the form
      const fullData = {
        ...data,
        description: '',
        website_url: '',
        tier: 'bronze' // Default tier
      };
      return apiClient.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/sponsors`, fullData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-sponsors'] });
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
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
            <Label htmlFor="logo_url">Logo URL or Path</Label>
            <Input
              id="logo_url"
              {...register('logo_url', { required: 'Logo URL is required' })}
              placeholder="https://example.com/logo.png or /public/sponsors-photos/company.png"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use full URL or local path like: /public/sponsors-photos/company-name.png
            </p>
            {errors.logo_url && (
              <p className="text-red-500 text-sm mt-1">{errors.logo_url.message}</p>
            )}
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
