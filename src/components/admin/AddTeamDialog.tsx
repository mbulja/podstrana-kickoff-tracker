
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient, api } from '@/lib/api';
import ImageUpload from './ImageUpload';

interface TeamFormData {
  name: string;
  category_id: number;
  logo: string;
}

interface AddTeamDialogProps {
  open: boolean;
  onClose: () => void;
}

const AddTeamDialog = ({ open, onClose }: AddTeamDialogProps) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<TeamFormData>({
    defaultValues: {
      name: '',
      category_id: 0,
      logo: ''
    }
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const logo = watch('logo');
  const categoryId = watch('category_id');

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiClient.get(api.admin.getCategories())
  });

  const createTeamMutation = useMutation({
    mutationFn: (data: TeamFormData) => {
      return apiClient.post(api.admin.addTeam(), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-teams'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({
        title: "Success",
        description: "Team created successfully"
      });
      reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create team",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: TeamFormData) => {
    if (!data.category_id) {
      toast({
        title: "Error",
        description: "Please select a category",
        variant: "destructive"
      });
      return;
    }
    createTeamMutation.mutate(data);
  };

  const handleImageUploaded = (imagePath: string) => {
    setValue('logo', imagePath);
  };

  const handleCategoryChange = (value: string) => {
    setValue('category_id', parseInt(value));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Team</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Team Name</Label>
            <Input
              id="name"
              {...register('name', { required: 'Team name is required' })}
              placeholder="Team Name"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={categoryId.toString()} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((category: any) => (
                  <SelectItem key={category.category_id} value={category.category_id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category_id && (
              <p className="text-red-500 text-sm mt-1">Category is required</p>
            )}
          </div>

          <ImageUpload
            label="Upload Team Logo"
            folder="team-photos"
            currentImage={logo}
            onImageUploaded={handleImageUploaded}
            adminOnly={true}
          />

          <div>
            <Label htmlFor="logo">Or enter logo URL/path manually (optional)</Label>
            <Input
              id="logo"
              {...register('logo')}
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
            <Button type="submit" disabled={createTeamMutation.isPending}>
              {createTeamMutation.isPending ? 'Creating...' : 'Create Team'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTeamDialog;
