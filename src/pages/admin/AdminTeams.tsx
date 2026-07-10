import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminSeasonBanner from '@/components/admin/AdminSeasonBanner';
import { useAdminSeason } from '@/hooks/useAdminSeason';
import AuthGuard from '@/components/admin/AuthGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Users, Edit, Save, X, UserPlus, AlertTriangle, Trash2 } from 'lucide-react';
import { api, apiClient, getTeamImageUrl } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import ImageUpload from '@/components/admin/ImageUpload';

const AdminTeams = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeYear, setActiveYear, tournaments } = useAdminSeason();

  const [selectedCategory, setSelectedCategory] = useState('1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState<number | null>(null);
  const [newTeam, setNewTeam] = useState({
    team_name: '',
    category_id: '1',
    year: activeYear ?? new Date().getFullYear(),
    team_photo: '',
    team_leader_name: ''
  });
  const [editTeam, setEditTeam] = useState({
    team_name: '',
    category_id: '1',
    year: activeYear ?? new Date().getFullYear(),
    team_photo: '',
    team_leader_name: ''
  });
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [selectedForEnroll, setSelectedForEnroll] = useState<Set<number>>(new Set());
  const [duplicateWarnings, setDuplicateWarnings] = useState<any[]>([]);
  const nameCheckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Sync year in newTeam form when active season changes
  useEffect(() => {
    if (activeYear) {
      setNewTeam(prev => ({ ...prev, year: activeYear }));
    }
  }, [activeYear]);

  // Duplicate name check — debounced 400ms
  useEffect(() => {
    if (nameCheckTimer.current) clearTimeout(nameCheckTimer.current);
    const name = newTeam.team_name.trim();
    if (name.length < 2) { setDuplicateWarnings([]); return; }
    nameCheckTimer.current = setTimeout(async () => {
      try {
        const results = await apiClient.get(api.public.searchTeamsGlobal(name));
        const matches = (results as any[]).filter((t: any) =>
          t.latest_name?.toLowerCase() === name.toLowerCase() ||
          (t.all_names as string[])?.some(n => n.toLowerCase() === name.toLowerCase())
        );
        setDuplicateWarnings(matches);
      } catch {
        setDuplicateWarnings([]);
      }
    }, 400);
    return () => { if (nameCheckTimer.current) clearTimeout(nameCheckTimer.current); };
  }, [newTeam.team_name]);

  const { data: categories = [] } = useCategories();

  const { data: teams, isLoading } = useQuery({
    queryKey: ['teams', selectedCategory, activeYear],
    queryFn: () => {
      const url = `${api.public.getTeams(parseInt(selectedCategory))}${activeYear ? `&year=${activeYear}` : ''}`;
      return apiClient.get(url);
    },
    enabled: activeYear !== null,
  });

  const addTeamMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('🚀 Frontend - Sending team data:', data);
      return apiClient.post(api.admin.addTeam(), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({
        title: "Success",
        description: "Team added successfully"
      });
      setShowAddForm(false);
      setDuplicateWarnings([]);
      setNewTeam({
        team_name: '',
        category_id: '1',
        year: new Date().getFullYear(),
        team_photo: '',
        team_leader_name: ''
      });
    },
    onError: (error) => {
      console.error('🔥 Frontend - Add team error:', error);
      toast({
        title: "Error",
        description: "Failed to add team",
        variant: "destructive"
      });
    }
  });

  const updateTeamMutation = useMutation({
    mutationFn: ({ teamId, data }: { teamId: number; data: any }) => {
      console.log('🚀 Frontend - Updating team data:', { teamId, data });
      return apiClient.put(api.admin.updateTeam(teamId), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({
        title: "Success",
        description: "Team updated successfully"
      });
      setEditingTeam(null);
    },
    onError: (error) => {
      console.error('🔥 Frontend - Update team error:', error);
      toast({
        title: "Error",
        description: "Failed to update team",
        variant: "destructive"
      });
    }
  });

  const deleteTeamMutation = useMutation({
    mutationFn: (teamId: number) => apiClient.delete(api.admin.deleteTeam(teamId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast({
        title: "Success",
        description: "Team deleted successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete team",
        variant: "destructive"
      });
    }
  });

  const { data: availableTeams = [] } = useQuery({
    queryKey: ['teams-available', activeYear],
    queryFn: () => apiClient.get(api.admin.getTeamsAvailableForSeason(activeYear!)),
    enabled: showEnrollDialog && activeYear !== null,
  });

  const enrollTeamMutation = useMutation({
    mutationFn: ({ teamId, categoryId }: { teamId: number; categoryId: number }) =>
      apiClient.post(api.admin.enrollTeamInSeason(), { teamId, year: activeYear, categoryId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['teams-available', activeYear] });
    },
    onError: () => {
      toast({ title: "Greška", description: "Dodavanje tima nije uspjelo.", variant: "destructive" });
    }
  });

  const handleEnrollSelected = async () => {
    const teamsToEnroll = (availableTeams as any[]).filter(t => selectedForEnroll.has(t.team_id));
    await Promise.all(teamsToEnroll.map(t => enrollTeamMutation.mutateAsync({ teamId: t.team_id, categoryId: t.category_id })));
    toast({ title: `${teamsToEnroll.length} ekipa dodano u sezonu ${activeYear}.` });
    setSelectedForEnroll(new Set());
    setShowEnrollDialog(false);
  };

  const toggleEnrollSelect = (teamId: number) => {
    setSelectedForEnroll(prev => {
      const next = new Set(prev);
      next.has(teamId) ? next.delete(teamId) : next.add(teamId);
      return next;
    });
  };

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('📤 Frontend - Submitting new team:', newTeam);
    addTeamMutation.mutate({
      team_name: newTeam.team_name,
      category_id: parseInt(newTeam.category_id),
      year: newTeam.year,
      team_photo: newTeam.team_photo,
      team_leader_name: newTeam.team_leader_name || null
    });
  };

  const handleUpdateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeam) {
      console.log('📤 Frontend - Submitting updated team:', editTeam);
      updateTeamMutation.mutate({
        teamId: editingTeam,
        data: {
          team_name: editTeam.team_name,
          category_id: parseInt(editTeam.category_id),
          year: editTeam.year,
          team_photo: editTeam.team_photo,
          team_leader_name: editTeam.team_leader_name || null
        }
      });
    }
  };

  const handleDeleteTeam = (teamId: number, teamName: string) => {
    if (window.confirm(`Are you sure you want to delete ${teamName}? This will also delete all players, matches, and related data for this team. This action cannot be undone.`)) {
      deleteTeamMutation.mutate(teamId);
    }
  };

  const startEditing = (team: any) => {
    setEditingTeam(team.team_id);
    setEditTeam({
      team_name: team.team_name,
      category_id: team.category_id.toString(),
      year: team.year,
      team_photo: team.team_photo || '',
      team_leader_name: team.team_leader_name || ''
    });
  };

  const cancelEditing = () => {
    setEditingTeam(null);
    setEditTeam({
      team_name: '',
      category_id: '1',
      year: new Date().getFullYear(),
      team_photo: '',
      team_leader_name: ''
    });
  };

  const getImageUrl = (teamPhoto: string) => {
    return getTeamImageUrl(teamPhoto);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <AdminSeasonBanner activeYear={activeYear} tournaments={tournaments} onYearChange={setActiveYear} />

        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Timovi — sezona {activeYear}</h1>
              <p className="text-gray-600 mt-2">Upravljanje ekipama turnira</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { setShowEnrollDialog(true); setSelectedForEnroll(new Set()); }}>
                <UserPlus className="w-4 h-4 mr-2" />
                Prijavi ekipu
              </Button>
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="w-4 h-4 mr-2" />
                Nova ekipa
              </Button>
            </div>
          </div>

          {/* Enrollment dialog */}
          {showEnrollDialog && (
            <Card className="mb-6 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Prijavi ekipe u sezonu {activeYear}
                </CardTitle>
                <p className="text-sm text-gray-500">
                  Odaberi ekipe iz prošlih sezona koje sudjeluju i u ovoj sezoni. Neće se kreirati novi unosi — ista ekipa dobiva novu sezonu.
                </p>
              </CardHeader>
              <CardContent>
                {(availableTeams as any[]).length === 0 ? (
                  <p className="text-sm text-gray-500 py-4 text-center">
                    Sve ekipe iz prošlih sezona već su prijavljene za sezonu {activeYear}, ili još nema ekipa u drugim sezonama.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-4">
                      {(availableTeams as any[]).map((team: any) => {
                        const checked = selectedForEnroll.has(team.team_id);
                        return (
                          <button
                            key={team.team_id}
                            type="button"
                            onClick={() => toggleEnrollSelect(team.team_id)}
                            className={`p-3 rounded-lg border-2 text-left transition-colors ${
                              checked
                                ? 'border-blue-500 bg-blue-50 text-blue-900'
                                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                            }`}
                          >
                            <div className="font-medium text-sm">{team.team_name}</div>
                            <div className="text-xs text-gray-400 mt-0.5">Sezona {team.last_year}</div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={handleEnrollSelected}
                        disabled={selectedForEnroll.size === 0 || enrollTeamMutation.isPending}
                      >
                        Prijavi odabrane ({selectedForEnroll.size})
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSelectedForEnroll(new Set((availableTeams as any[]).map((t: any) => t.team_id)));
                        }}
                      >
                        Odaberi sve
                      </Button>
                      <Button variant="outline" onClick={() => setShowEnrollDialog(false)}>
                        Zatvori
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Category Filter */}
          <div className="mb-6">
            <Label htmlFor="category">Filter by Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.category_id} value={cat.category_id.toString()}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Add Team Form */}
          {showAddForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Add New Team</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddTeam} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="team_name">Team Name</Label>
                      <Input
                        id="team_name"
                        value={newTeam.team_name}
                        onChange={(e) => setNewTeam(prev => ({ ...prev, team_name: e.target.value }))}
                        required
                      />
                      {duplicateWarnings.length > 0 && (
                        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 flex gap-2 text-sm text-amber-800">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                          <div>
                            <p className="font-semibold mb-1">Ekipa s ovim imenom već postoji!</p>
                            {duplicateWarnings.map((t: any) => (
                              <p key={t.team_id} className="text-xs">
                                <span className="font-medium">{t.latest_name}</span>
                                {' — sezon'}{'e: '}{(t.years as number[])?.join(', ')}
                              </p>
                            ))}
                            <p className="mt-1.5 text-xs">Koristite <span className="font-semibold">"Prijavi ekipu"</span> da dodate ovu ekipu u sezonu {activeYear} bez stvaranja duplikata.</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_category">Category</Label>
                      <Select 
                        value={newTeam.category_id} 
                        onValueChange={(value) => setNewTeam(prev => ({ ...prev, category_id: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat: any) => (
                            <SelectItem key={cat.category_id} value={cat.category_id.toString()}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <ImageUpload
                    label="Upload Team Photo"
                    folder="team-photos"
                    onImageUploaded={(imagePath) => setNewTeam(prev => ({ ...prev, team_photo: imagePath }))}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="new_team_leader">Voditelj <span className="text-gray-400 text-xs">(opcionalno, samo za ovu sezonu)</span></Label>
                    <Input
                      id="new_team_leader"
                      placeholder="Ime i prezime"
                      value={newTeam.team_leader_name}
                      onChange={(e) => setNewTeam(prev => ({ ...prev, team_leader_name: e.target.value }))}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={addTeamMutation.isPending}>
                      {addTeamMutation.isPending ? 'Adding...' : 'Add Team'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => { setShowAddForm(false); setDuplicateWarnings([]); }}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Teams List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full text-center">Loading teams...</div>
            ) : (
              teams?.map((team: any) => (
                <Card key={team.team_id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        {team.team_name}
                      </div>
                      {editingTeam !== team.team_id && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEditing(team)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTeam(team.team_id, team.team_name)}
                            disabled={deleteTeamMutation.isPending}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {editingTeam === team.team_id ? (
                      <form onSubmit={handleUpdateTeam} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit_team_name">Team Name</Label>
                          <Input
                            id="edit_team_name"
                            value={editTeam.team_name}
                            onChange={(e) => setEditTeam(prev => ({ ...prev, team_name: e.target.value }))}
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="edit_category">Category</Label>
                          <Select 
                            value={editTeam.category_id} 
                            onValueChange={(value) => setEditTeam(prev => ({ ...prev, category_id: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((cat: any) => (
                                <SelectItem key={cat.category_id} value={cat.category_id.toString()}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <ImageUpload
                          label="Update Team Photo"
                          folder="team-photos"
                          currentImage={editTeam.team_photo}
                          onImageUploaded={(imagePath) => setEditTeam(prev => ({ ...prev, team_photo: imagePath }))}
                        />
                        {editTeam.team_photo && editTeam.team_photo !== '' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setEditTeam(prev => ({ ...prev, team_photo: '' }))}
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Ukloni sliku
                          </Button>
                        )}
                        {editTeam.team_photo === '' && (
                          <p className="text-xs text-red-500">Slika će biti uklonjena pri spremanju.</p>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="edit_team_leader">Voditelj <span className="text-gray-400 text-xs">(opcionalno, samo za sezonu {team.year})</span></Label>
                          <Input
                            id="edit_team_leader"
                            placeholder="Ime i prezime"
                            value={editTeam.team_leader_name}
                            onChange={(e) => setEditTeam(prev => ({ ...prev, team_leader_name: e.target.value }))}
                          />
                        </div>

                        <div className="flex gap-2">
                          <Button type="submit" size="sm" disabled={updateTeamMutation.isPending}>
                            <Save className="w-4 h-4 mr-2" />
                            {updateTeamMutation.isPending ? 'Saving...' : 'Save'}
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={cancelEditing}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">
                          Category: {categories.find((c: any) => c.category_id === team.category_id)?.name}
                        </p>
                        <p className="text-sm text-gray-600">Year: {team.year}</p>
                        {team.team_leader_name && (
                          <p className="text-sm text-gray-600">Voditelj: {team.team_leader_name}</p>
                        )}
                        {team.team_photo && (
                          <img 
                            src={getImageUrl(team.team_photo)} 
                            alt={team.team_name}
                            className="w-full h-32 object-cover rounded mt-2"
                            onError={(e) => {
                              console.log('❌ Admin - Team image failed to load:', team.team_photo);
                              console.log('🔗 Admin - Attempted URL:', getImageUrl(team.team_photo));
                              e.currentTarget.style.display = 'none';
                            }}
                            onLoad={() => {
                              console.log('✅ Admin - Team image loaded successfully:', team.team_photo);
                              console.log('🔗 Admin - Final URL used:', getImageUrl(team.team_photo));
                            }}
                          />
                        )}
                        <Button 
                          className="w-full mt-4"
                          variant="outline"
                          onClick={() => navigate('/admin/players', { state: { teamId: team.team_id } })}
                        >
                          Manage Players
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
};

export default AdminTeams;
