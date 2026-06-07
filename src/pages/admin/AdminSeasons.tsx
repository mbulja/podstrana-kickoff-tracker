import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Calendar, CheckCircle, Clock, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { apiClient, api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '@/components/admin/ImageUpload';

interface Tournament {
  year: number;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
  logo_url: string | null;
}

const emptyForm = { year: '', name: '', start_date: '', end_date: '', status: 'pending', logo_url: '' };

const AdminSeasons = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ['admin-tournaments'],
    queryFn: () => apiClient.get(api.admin.getTournaments()),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-tournaments'] });

  const addMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addTournament(), data),
    onSuccess: () => { toast({ title: 'Sezona kreirana' }); invalidate(); setDialogOpen(false); },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće kreirati sezonu', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ year, data }: { year: number; data: any }) =>
      apiClient.put(api.admin.updateTournament(year), data),
    onSuccess: () => { toast({ title: 'Sezona ažurirana' }); invalidate(); setDialogOpen(false); },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće ažurirati sezonu', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (year: number) => apiClient.delete(api.admin.deleteTournament(year)),
    onSuccess: () => { toast({ title: 'Sezona obrisana' }); invalidate(); },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće obrisati sezonu', variant: 'destructive' }),
  });

  const openAdd = () => {
    setEditingTournament(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (t: Tournament) => {
    setEditingTournament(t);
    setForm({
      year: t.year.toString(),
      name: t.name || '',
      start_date: t.start_date?.split('T')[0] || '',
      end_date: t.end_date?.split('T')[0] || '',
      status: t.status || 'pending',
      logo_url: t.logo_url || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const payload = {
      year: parseInt(form.year),
      name: form.name,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      status: form.status,
      logo_url: form.logo_url || null,
    };
    if (editingTournament) {
      updateMutation.mutate({ year: editingTournament.year, data: payload });
    } else {
      addMutation.mutate(payload);
    }
  };

  const statusIcon = (status: string) => {
    if (status === 'active') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (status === 'completed') return <Archive className="w-4 h-4 text-gray-500" />;
    return <Clock className="w-4 h-4 text-yellow-500" />;
  };

  const statusLabel = (status: string) => {
    if (status === 'active') return 'Aktivan';
    if (status === 'completed') return 'Završen';
    return 'U pripremi';
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Upravljanje sezonama</h1>
        <Button onClick={openAdd} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nova sezona
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Učitavanje...</div>
      ) : tournaments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Nema kreiranh sezona. Kliknite "Nova sezona" za početak.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tournaments.map((t) => (
            <Card key={t.year} className="border border-gray-200">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                    {t.logo_url ? (
                      <img src={t.logo_url} alt={`Logo ${t.year}`} className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="text-lg font-bold text-blue-700">{t.year}</span>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{t.name || `Sezona ${t.year}`}</p>
                    <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                      {statusIcon(t.status)}
                      <span>{statusLabel(t.status)}</span>
                      {t.start_date && (
                        <span className="ml-2 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(t.start_date).toLocaleDateString('hr-HR')}
                          {t.end_date && ` – ${new Date(t.end_date).toLocaleDateString('hr-HR')}`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(t)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => deleteMutation.mutate(t.year)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTournament ? 'Uredi sezonu' : 'Nova sezona'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Godina *</Label>
              <Input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder="npr. 2026"
                disabled={!!editingTournament}
              />
            </div>
            <div>
              <Label>Naziv *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="npr. Podstrana Kickoff 2026"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Datum početka</Label>
                <Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <div>
                <Label>Datum završetka</Label>
                <Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">U pripremi</SelectItem>
                  <SelectItem value="active">Aktivan</SelectItem>
                  <SelectItem value="completed">Završen</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <ImageUpload
                label="Logo sezone"
                folder="tournament-logos"
                currentImage={form.logo_url || undefined}
                onImageUploaded={(url) => setForm({ ...form, logo_url: url })}
              />
              {form.logo_url && (
                <div className="mt-2 flex items-center gap-3">
                  <img src={form.logo_url} alt="Logo preview" className="h-16 w-auto object-contain rounded border p-1" />
                  <button
                    type="button"
                    className="text-xs text-red-500 hover:underline"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                  >
                    Ukloni logo
                  </button>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Odustani</Button>
            <Button onClick={handleSubmit} disabled={!form.year || !form.name}>
              {editingTournament ? 'Spremi' : 'Kreiraj'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSeasons;
