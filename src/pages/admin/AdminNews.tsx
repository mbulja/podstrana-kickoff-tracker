
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Edit, Plus, Calendar, User } from 'lucide-react';
import { api, apiClient, getNewsImageUrl } from '@/lib/api';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminSeasonBanner from '@/components/admin/AdminSeasonBanner';
import AuthGuard from '@/components/admin/AuthGuard';
import { useAdminSeason } from '@/hooks/useAdminSeason';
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
  show_in_slideshow?: boolean;
}

const emptyForm = { title: '', content: '', description: '', author: '', image: '', show_in_slideshow: true };

const AdminNews = () => {
  const { activeYear, setActiveYear, tournaments } = useAdminSeason();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [newNews, setNewNews] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-news'] });
    queryClient.invalidateQueries({ queryKey: ['news'] });
  };

  const yearParam = activeYear ? `?year=${activeYear}` : '';
  const { data: newsItems = [], isLoading } = useQuery({
    queryKey: ['admin-news', activeYear],
    queryFn: () => apiClient.get(`${api.admin.getNews()}${yearParam}`)
  });

  const addNewsMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addNews(), data),
    onSuccess: () => {
      invalidate();
      setIsAddDialogOpen(false);
      setNewNews(emptyForm);
      toast({ title: 'Vijest dodana.' });
    },
    onError: () => toast({ title: 'Greška pri dodavanju vijesti.', variant: 'destructive' }),
  });

  const updateNewsMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiClient.put(api.admin.updateNews(id), data),
    onSuccess: () => {
      invalidate();
      setEditingNews(null);
      toast({ title: 'Vijest ažurirana.' });
    },
    onError: () => toast({ title: 'Greška pri ažuriranju vijesti.', variant: 'destructive' }),
  });

  const deleteNewsMutation = useMutation({
    mutationFn: (newsId: number) => apiClient.delete(api.admin.deleteNews(newsId)),
    onSuccess: () => { invalidate(); toast({ title: 'Vijest obrisana.' }); },
    onError: () => toast({ title: 'Greška pri brisanju vijesti.', variant: 'destructive' }),
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNews.title || !newNews.content || !newNews.author) {
      toast({ title: 'Naslov, sadržaj i autor su obavezni.', variant: 'destructive' });
      return;
    }
    addNewsMutation.mutate({ ...newNews, year: activeYear });
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews) return;
    if (!editForm.title || !editForm.content || !editForm.author) {
      toast({ title: 'Naslov, sadržaj i autor su obavezni.', variant: 'destructive' });
      return;
    }
    updateNewsMutation.mutate({ id: editingNews.id, data: editForm });
  };

  const openEdit = (news: NewsItem) => {
    setEditForm({
      title: news.title || '',
      content: news.content || '',
      description: news.description || '',
      author: news.author || '',
      image: news.image || '',
      show_in_slideshow: news.show_in_slideshow !== false,
    });
    setEditingNews(news);
  };

  const formatCroatianDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('hr-HR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <AdminSeasonBanner activeYear={activeYear} tournaments={tournaments} onYearChange={setActiveYear} />
        <div className="container mx-auto px-4 py-8">
          {isLoading ? (
            <div className="text-center">Učitavanje...</div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Upravljanje vijestima</h1>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj vijest
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Nova vijest</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAdd} className="space-y-4 overflow-y-auto pr-1 flex-1">
                      <div>
                        <Label>Naslov *</Label>
                        <Input value={newNews.title} onChange={(e) => setNewNews(p => ({ ...p, title: e.target.value }))} placeholder="Naslov vijesti" required />
                      </div>
                      <div>
                        <Label>Autor *</Label>
                        <Input value={newNews.author} onChange={(e) => setNewNews(p => ({ ...p, author: e.target.value }))} placeholder="Ime autora" required />
                      </div>
                      <div>
                        <Label>Sadržaj *</Label>
                        <Textarea value={newNews.content} onChange={(e) => setNewNews(p => ({ ...p, content: e.target.value }))} placeholder="Tekst vijesti" rows={4} required />
                      </div>
                      <div>
                        <Label>Kratki opis (neobavezno)</Label>
                        <Textarea value={newNews.description} onChange={(e) => setNewNews(p => ({ ...p, description: e.target.value }))} placeholder="Kratki sažetak" rows={2} />
                      </div>
                      <ImageUpload
                        label="Slika vijesti (16:9 landscape format preporučeno)"
                        folder="news-images"
                        currentImage={newNews.image}
                        onImageUploaded={(url) => setNewNews(p => ({ ...p, image: url }))}
                      />
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="new-news-slideshow"
                          checked={newNews.show_in_slideshow}
                          onCheckedChange={(checked) => setNewNews(p => ({ ...p, show_in_slideshow: !!checked }))}
                        />
                        <Label htmlFor="new-news-slideshow" className="font-normal cursor-pointer">
                          Prikaži u slideshowu na početnoj stranici
                        </Label>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>Odustani</Button>
                        <Button type="submit" disabled={addNewsMutation.isPending}>
                          {addNewsMutation.isPending ? 'Sprema...' : 'Dodaj vijest'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Edit dialog */}
              <Dialog open={!!editingNews} onOpenChange={(open) => { if (!open) setEditingNews(null); }}>
                <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                  <DialogHeader>
                    <DialogTitle>Uredi vijest</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleEdit} className="space-y-4 overflow-y-auto pr-1 flex-1">
                    <div>
                      <Label>Naslov *</Label>
                      <Input value={editForm.title} onChange={(e) => setEditForm(p => ({ ...p, title: e.target.value }))} placeholder="Naslov vijesti" required />
                    </div>
                    <div>
                      <Label>Autor *</Label>
                      <Input value={editForm.author} onChange={(e) => setEditForm(p => ({ ...p, author: e.target.value }))} placeholder="Ime autora" required />
                    </div>
                    <div>
                      <Label>Sadržaj *</Label>
                      <Textarea value={editForm.content} onChange={(e) => setEditForm(p => ({ ...p, content: e.target.value }))} placeholder="Tekst vijesti" rows={4} required />
                    </div>
                    <div>
                      <Label>Kratki opis (neobavezno)</Label>
                      <Textarea value={editForm.description} onChange={(e) => setEditForm(p => ({ ...p, description: e.target.value }))} placeholder="Kratki sažetak" rows={2} />
                    </div>
                    <ImageUpload
                      label="Slika vijesti (16:9 landscape format preporučeno)"
                      folder="news-images"
                      currentImage={editForm.image}
                      onImageUploaded={(url) => setEditForm(p => ({ ...p, image: url }))}
                    />
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="edit-news-slideshow"
                        checked={editForm.show_in_slideshow}
                        onCheckedChange={(checked) => setEditForm(p => ({ ...p, show_in_slideshow: !!checked }))}
                      />
                      <Label htmlFor="edit-news-slideshow" className="font-normal cursor-pointer">
                        Prikaži u slideshowu na početnoj stranici
                      </Label>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button type="button" variant="outline" onClick={() => setEditingNews(null)}>Odustani</Button>
                      <Button type="submit" disabled={updateNewsMutation.isPending}>
                        {updateNewsMutation.isPending ? 'Sprema...' : 'Spremi promjene'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {newsItems.map((news: NewsItem) => (
                  <Card key={news.id} className="overflow-hidden">
                    <div className="relative h-48">
                      <img
                        src={getNewsImageUrl(news.image || '')}
                        alt={news.title}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop'; }}
                      />
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg">{news.title}</CardTitle>
                        {news.show_in_slideshow !== false ? (
                          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700 whitespace-nowrap">U slideshowu</span>
                        ) : (
                          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 whitespace-nowrap">Nije u slideshowu</span>
                        )}
                      </div>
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
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(news)}>
                          <Edit className="w-4 h-4" />
                        </Button>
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nema vijesti</h3>
                  <p className="text-gray-600 mb-4">Kliknite "Dodaj vijest" za početak.</p>
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Dodaj prvu vijest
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
