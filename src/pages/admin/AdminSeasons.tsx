import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Calendar, CheckCircle, Clock, Archive, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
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
  about_image_url: string | null;
  reg_seniori: string | null;
  reg_mladi: string | null;
  reg_veterani: string | null;
}

const emptyForm = { year: '', name: '', start_date: '', end_date: '', status: 'pending', logo_url: '', about_image_url: '' };
const emptyRegs = { reg_seniori: '', reg_mladi: '', reg_veterani: '' };

const REG_TABS = [
  { key: 'reg_seniori' as const, label: 'Seniori' },
  { key: 'reg_mladi'   as const, label: 'Mladi' },
  { key: 'reg_veterani' as const, label: 'Veterani' },
];

const AdminSeasons = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [regDialog, setRegDialog] = useState<Tournament | null>(null);
  const [regs, setRegs] = useState(emptyRegs);
  const [activeRegTab, setActiveRegTab] = useState<'reg_seniori' | 'reg_mladi' | 'reg_veterani'>('reg_seniori');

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

  const saveRegsMutation = useMutation({
    mutationFn: ({ year, data }: { year: number; data: any }) =>
      apiClient.put(api.admin.updateTournament(year), data),
    onSuccess: () => { toast({ title: 'Propozicije spremljene' }); invalidate(); setRegDialog(null); },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće spremiti propozicije', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (year: number) => apiClient.delete(api.admin.deleteTournament(year)),
    onSuccess: () => { toast({ title: 'Sezona obrisana' }); invalidate(); },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće obrisati sezonu', variant: 'destructive' }),
  });

  const openRegs = (t: Tournament) => {
    setRegDialog(t);
    setActiveRegTab('reg_seniori');
    setRegs({
      reg_seniori: t.reg_seniori || '',
      reg_mladi: t.reg_mladi || '',
      reg_veterani: t.reg_veterani || '',
    });
  };

  const handleSaveRegs = () => {
    if (!regDialog) return;
    // Pass all existing tournament fields plus updated regs
    saveRegsMutation.mutate({
      year: regDialog.year,
      data: {
        name: regDialog.name,
        start_date: regDialog.start_date?.split('T')[0] || null,
        end_date: regDialog.end_date?.split('T')[0] || null,
        status: regDialog.status,
        logo_url: regDialog.logo_url || null,
        reg_seniori: regs.reg_seniori || null,
        reg_mladi: regs.reg_mladi || null,
        reg_veterani: regs.reg_veterani || null,
      },
    });
  };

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
      about_image_url: t.about_image_url || '',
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
      about_image_url: form.about_image_url || null,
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
                  <Button variant="outline" size="sm" title="Uredi propozicije" onClick={() => openRegs(t)}>
                    <FileText className="w-4 h-4" />
                  </Button>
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
        <DialogContent className="max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingTournament ? 'Uredi sezonu' : 'Nova sezona'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 overflow-y-auto pr-1 flex-1">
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
                label="Logo sezone (za navigaciju — preporučeno bez pozadine)"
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
            <div>
              <ImageUpload
                label="Slika za stranicu 'O turniru' (s pozadinom)"
                folder="tournament-about"
                currentImage={form.about_image_url || undefined}
                onImageUploaded={(url) => setForm({ ...form, about_image_url: url })}
              />
              {form.about_image_url && (
                <div className="mt-2 flex items-center gap-3">
                  <img src={form.about_image_url} alt="About slika preview" className="h-16 w-auto object-contain rounded border p-1" />
                  <button
                    type="button"
                    className="text-xs text-red-500 hover:underline"
                    onClick={() => setForm({ ...form, about_image_url: '' })}
                  >
                    Ukloni sliku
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

      {/* Regulations dialog */}
      <Dialog open={!!regDialog} onOpenChange={(open) => { if (!open) setRegDialog(null); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Propozicije — Sezona {regDialog?.year}
            </DialogTitle>
          </DialogHeader>

          {/* Category tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
            {REG_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveRegTab(tab.key)}
                className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${
                  activeRegTab === tab.key ? 'bg-white shadow text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden">
            <Textarea
              className="h-96 font-mono text-xs resize-none"
              placeholder={`Upiši propozicije za ${REG_TABS.find(t => t.key === activeRegTab)?.label}...`}
              value={regs[activeRegTab]}
              onChange={(e) => setRegs(prev => ({ ...prev, [activeRegTab]: e.target.value }))}
            />
            <p className="text-xs text-gray-400 mt-1">
              Koristi "ČLANAK 1." format — svaki članak će biti automatski formatiran na javnoj stranici.
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRegDialog(null)}>Odustani</Button>
            <Button onClick={handleSaveRegs} disabled={saveRegsMutation.isPending}>
              {saveRegsMutation.isPending ? 'Sprema...' : 'Spremi propozicije'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSeasons;
