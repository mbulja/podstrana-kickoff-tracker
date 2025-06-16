
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Trash2, Edit, Plus, Calendar, User } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { useToast } from '@/components/ui/use-toast';

interface NewsItem {
  id: number;
  title: string;
  content: string;
  description?: string;
  author: string;
  date: string;
  image?: string;
}

const AdminNews = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [newNews, setNewNews] = useState({
    title: '',
    content: '',
    description: '',
    author: '',
    image: null as File | null
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['admin-news'],
    queryFn: () => apiClient.get(api.admin.getNews())
  });

  const addNewsMutation = useMutation({
    mutationFn: async (newsData: FormData) => {
      // Enhanced debugging - log all FormData entries
      console.log('=== SENDING FORMDATA TO BACKEND ===');
      for (let [key, value] of newsData.entries()) {
        if (value instanceof File) {
          console.log(`${key}: File - name: ${value.name}, size: ${value.size}, type: ${value.type}`);
        } else {
          console.log(`${key}: ${value}`);
        }
      }
      console.log('=== END FORMDATA ===');
      
      const response = await apiClient.post(api.admin.addNews(), newsData);
      
      console.log('=== BACKEND RESPONSE ===');
      console.log('Response:', response);
      console.log('=== END RESPONSE ===');
      
      return response;
    },
    onSuccess: (response) => {
      console.log('News added successfully:', response);
      queryClient.invalidateQueries({ queryKey: ['admin-news'] });
      queryClient.invalidateQueries({ queryKey: ['news'] });
      setIsAddDialogOpen(false);
      setNewNews({ title: '', content: '', description: '', author: '', image: null });
      toast({ title: 'News added successfully!' });
    },
    onError: (error) => {
      console.error('Error adding news:', error);
      toast({ title: 'Error adding news', variant: 'destructive' });
    }
  });

  const deleteNewsMutation = useMutation({
    mutationFn: (newsId: number) => apiClient.delete(api.admin.deleteNews(newsId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-news'] });
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast({ title: 'News deleted successfully!' });
    },
    onError: (error) => {
      console.error('Error deleting news:', error);
      toast({ title: 'Error deleting news', variant: 'destructive' });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== FORM SUBMISSION DATA ===');
    console.log('Form state before submission:', newNews);
    console.log('Author value specifically:', newNews.author);
    console.log('=== END FORM DATA ===');
    
    if (!newNews.title || !newNews.content || !newNews.author) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    const formData = new FormData();
    formData.append('title', newNews.title);
    formData.append('content', newNews.content);
    formData.append('description', newNews.description);
    formData.append('author', newNews.author);
    
    if (newNews.image) {
      formData.append('image', newNews.image);
      console.log('Image file being uploaded:', {
        name: newNews.image.name,
        size: newNews.image.size,
        type: newNews.image.type
      });
    } else {
      console.log('No image file selected');
    }

    addNewsMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('File selected:', {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      setNewNews(prev => ({ ...prev, image: file }));
    }
  };

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop';
    
    if (imagePath.startsWith('http')) return imagePath;
    
    // Handle both /news-images and news-images paths
    if (imagePath.startsWith('/news-images') || imagePath.startsWith('news-images')) {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
      const finalUrl = `${backendUrl}${cleanPath}`;
      console.log('Constructed image URL:', finalUrl);
      return finalUrl;
    }
    
    return imagePath;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading news...</div>
        </div>
      </div>
    );
  }

  // Debug logging for news items
  console.log('=== LOADED NEWS ITEMS ===');
  console.log('News items from backend:', newsItems);
  console.log('=== END NEWS ITEMS ===');

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">News Management</h1>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add News
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New News Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={newNews.title}
                    onChange={(e) => {
                      console.log('Title changed to:', e.target.value);
                      setNewNews(prev => ({ ...prev, title: e.target.value }));
                    }}
                    placeholder="Enter news title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="author">Author *</Label>
                  <Input
                    id="author"
                    value={newNews.author}
                    onChange={(e) => {
                      console.log('Author changed to:', e.target.value);
                      setNewNews(prev => ({ ...prev, author: e.target.value }));
                    }}
                    placeholder="Enter author name"
                    required
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Current author value: "{newNews.author}"
                  </div>
                </div>
                <div>
                  <Label htmlFor="content">Content *</Label>
                  <Textarea
                    id="content"
                    value={newNews.content}
                    onChange={(e) => setNewNews(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Enter news content"
                    rows={4}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Additional Description</Label>
                  <Textarea
                    id="description"
                    value={newNews.description}
                    onChange={(e) => setNewNews(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter additional details (optional)"
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="image">Image</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  {newNews.image && (
                    <div className="text-xs text-gray-500 mt-1">
                      Selected file: {newNews.image.name} ({(newNews.image.size / 1024).toFixed(1)} KB)
                    </div>
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={addNewsMutation.isPending}>
                    {addNewsMutation.isPending ? 'Adding...' : 'Add News'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newsItems.map((news: NewsItem) => (
            <Card key={news.id} className="overflow-hidden">
              <div className="relative h-48">
                <img
                  src={getImageUrl(news.image || '')}
                  alt={news.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error('Admin card image failed to load:', news.image);
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop';
                  }}
                />
              </div>
              <CardHeader>
                <CardTitle className="text-lg">{news.title}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{news.author}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(news.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4 line-clamp-3">{news.content}</p>
                {news.description && (
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                    <strong>Additional details:</strong> {news.description}
                  </p>
                )}
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteNewsMutation.mutate(news.id)}
                    disabled={deleteNewsMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {newsItems.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No news items found</h3>
            <p className="text-gray-600 mb-4">Start by adding your first news item.</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add First News
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNews;
