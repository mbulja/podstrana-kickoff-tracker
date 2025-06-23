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
import AuthGuard from '@/components/admin/AuthGuard';
import { useToast } from '@/components/ui/use-toast';
import ImageUpload from '@/components/admin/ImageUpload';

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
    image: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['admin-news'],
    queryFn: () => apiClient.get(api.admin.getNews())
  });

  const addNewsMutation = useMutation({
    mutationFn: async (newsData: any) => {
      console.log('=== SENDING NEWS DATA TO BACKEND ===');
      console.log('News data:', newsData);
      console.log('=== END NEWS DATA ===');
      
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
      setNewNews({ title: '', content: '', description: '', author: '', image: '' });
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
    console.log('Image path:', newNews.image);
    console.log('=== END FORM DATA ===');
    
    if (!newNews.title || !newNews.content || !newNews.author) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    const newsData = {
      title: newNews.title,
      content: newNews.content,
      description: newNews.description,
      author: newNews.author,
      image: newNews.image
    };

    addNewsMutation.mutate(newsData);
  };

  const handleImageUploaded = (imagePath: string) => {
    setNewNews(prev => ({ ...prev, image: imagePath }));
  };

  // Updated image URL function to match other components
  const getImageUrl = (imagePath: string) => {
    console.log('🔍 Admin News - Processing image path:', imagePath);
    
    if (!imagePath) {
      console.log('❌ Admin News - No image path provided, using fallback');
      return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop';
    }
    
    // If it's already a full URL, use it
    if (imagePath.startsWith('http')) {
      console.log('✅ Admin News - Using full URL:', imagePath);
      return imagePath;
    }
    
    // If it starts with /, it's the new format from backend
    if (imagePath.startsWith('/')) {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const fullUrl = `${backendUrl}/public${imagePath}`;
      console.log('✅ Admin News - Constructed backend URL:', fullUrl);
      return fullUrl;
    }
    
    // Fallback for old format - just filename
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const fullUrl = `${backendUrl}/public/news-images/${imagePath}`;
    console.log('✅ Admin News - Constructed fallback URL:', fullUrl);
    return fullUrl;
  };

  // Croatian date formatting function
  const formatCroatianDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          {isLoading ? (
            <div className="text-center">Loading news...</div>
          ) : (
            <>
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

                      <ImageUpload
                        label="Upload News Image"
                        folder="news-images"
                        currentImage={newNews.image}
                        onImageUploaded={handleImageUploaded}
                      />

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
                        onLoad={() => {
                          console.log('✅ Admin News - Image loaded successfully:', news.image);
                        }}
                        onError={(e) => {
                          console.error('❌ Admin News - Image failed to load:', news.image);
                          console.error('🔗 Admin News - Attempted URL:', e.currentTarget.src);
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
                          <span>{formatCroatianDate(news.date)}</span>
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
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  );
};

export default AdminNews;
