
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';
import ImageUpload from './ImageUpload';

interface SponsorFormData {
  name: string;
  logo_url: string;
  tier: string;
}

interface AddSponsorDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddSponsorDialog = ({ open, onClose }: AddSponsorDialogProps) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<SponsorFormData>({
    defaultValues: {
      name: '',
      logo_url: '',
      tier: 'bronze'
    }
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const logoUrl = watch('logo_url');
  const tier = watch('tier');

  const createSponsorMutation = useMutation({
    mutationFn: (data: SponsorFormData) => {
      return apiClient.post(`${import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com'}/api/admin/sponsors`, data);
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

  const handleImageUploaded = (imagePath: string) => {
    setValue('logo_url', imagePath);
  };

  const handleTierChange = (value: string) => {
    setValue('tier', value);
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
            <Select value={tier} onValueChange={handleTierChange}>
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

          <ImageUpload
            label="Upload Sponsor Logo"
            folder="sponsors-photos"
            currentImage={logoUrl}
            onImageUploaded={handleImageUploaded}
          />

          <div>
            <Label htmlFor="logo_url">Or enter logo URL/path manually (optional)</Label>
            <Input
              id="logo_url"
              {...register('logo_url')}
              placeholder="https://example.com/logo.png or leave empty if uploaded above"
            />
            <p className="text-xs text-gray-500 mt-1">
              Optional: Use if you have an external URL or want to enter path manually
            </p>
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
