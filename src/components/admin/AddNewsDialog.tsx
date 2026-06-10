
import React from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient, api } from '@/lib/api';
import ImageUpload from './ImageUpload';

interface NewsFormData {
  title: string;
  content: string;
  description: string;
  author: string;
  image: string;
  year: number | null;
}

interface AddNewsDialogProps {
  open: boolean;
  onClose: () => void;
  activeYear: number | null;
}

const AddNewsDialog = ({ open, onClose, activeYear }: AddNewsDialogProps) => {

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<NewsFormData>({
    defaultValues: {
      title: '',
      content: '',
      description: '',
      author: '',
      image: '',
      year: activeYear,
    }
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const image = watch('image');

  const createNewsMutation = useMutation({
    mutationFn: (data: NewsFormData) =>
      apiClient.post(api.admin.addNews(), { ...data, year: data.year || activeYear }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-news'] });
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast({
        title: "Success",
        description: "News article created successfully"
      });
      reset();
      onClose();
    },
    onError: (error) => {
      console.error('💥 Frontend - News creation error:', error);
      toast({
        title: "Error",
        description: "Failed to create news article",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: NewsFormData) => {
    console.log('📤 Frontend - Submitting news form:', data);
    createNewsMutation.mutate(data);
  };

  const handleImageUploaded = (imagePath: string) => {
    console.log('🖼️ Frontend - Image uploaded for news:', imagePath);
    setValue('image', imagePath);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add News Article</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="Article title"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Short description of the article"
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              {...register('content', { required: 'Content is required' })}
              placeholder="Full article content"
              rows={6}
            />
            {errors.content && (
              <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              {...register('author', { required: 'Author is required' })}
              placeholder="Article author"
            />
            {errors.author && (
              <p className="text-red-500 text-sm mt-1">{errors.author.message}</p>
            )}
          </div>

          <ImageUpload
            label="Upload Article Image"
            folder="news-images"
            currentImage={image}
            onImageUploaded={handleImageUploaded}
            adminOnly={true}
          />

          <div>
            <Label htmlFor="image">Or enter image URL/path manually (optional)</Label>
            <Input
              id="image"
              {...register('image')}
              placeholder="https://example.com/image.png or leave empty if uploaded above"
            />
            <p className="text-xs text-gray-500 mt-1">
              Optional: Use if you have an external URL or want to enter path manually
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createNewsMutation.isPending}>
              {createNewsMutation.isPending ? 'Creating...' : 'Create Article'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddNewsDialog;
