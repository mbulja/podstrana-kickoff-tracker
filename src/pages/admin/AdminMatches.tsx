
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminSeasonBanner from '@/components/admin/AdminSeasonBanner';
import { useAdminSeason } from '@/hooks/useAdminSeason';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Play,
  Pause,
  CheckCircle,
  Clock,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import AddMatchDialog from '@/components/admin/AddMatchDialog';
import EditMatchDialog from '@/components/admin/EditMatchDialog';

const AdminMatches = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddMatch, setShowAddMatch] = useState(false);
  const [editingMatch, setEditingMatch] = useState<any>(null);
  const { activeYear, setActiveYear, tournaments } = useAdminSeason();

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const { data: matches, isLoading } = useQuery({
    queryKey: ['admin-matches', activeYear],
    queryFn: () => apiClient.get(`${api.admin.getAllMatches()}${activeYear ? `?year=${activeYear}` : ''}`),
    enabled: activeYear !== null,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ matchId, status }: { matchId: number, status: string }) =>
      apiClient.put(api.admin.updateMatchStatus(matchId), { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match status updated successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update match status",
        variant: "destructive"
      });
    }
  });

  const deleteMatchMutation = useMutation({
    mutationFn: (matchId: number) => apiClient.delete(api.admin.deleteMatch(matchId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match deleted successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete match",
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'zakazana': return 'bg-blue-500';
      case 'uživo': return 'bg-red-500';
      case 'odigrano': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'zakazana': return <Clock className="w-4 h-4" />;
      case 'uživo': return <Play className="w-4 h-4" />;
      case 'odigrano': return <CheckCircle className="w-4 h-4" />;
      default: return <Pause className="w-4 h-4" />;
    }
  };

  const handleStatusChange = (matchId: number, newStatus: string) => {
    updateStatusMutation.mutate({ matchId, status: newStatus });
  };

  const handleDeleteMatch = (matchId: number, matchInfo: string) => {
    if (window.confirm(`Are you sure you want to delete this match: ${matchInfo}? This will also delete all goals, cards, and player lineups for this match. This action cannot be undone.`)) {
      deleteMatchMutation.mutate(matchId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading matches...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <AdminSeasonBanner activeYear={activeYear} tournaments={tournaments} onYearChange={setActiveYear} />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Utakmice — sezona {activeYear}</h1>
            <p className="text-gray-600 mt-2">Upravljanje utakmicama turnira</p>
          </div>
          <Button onClick={() => setShowAddMatch(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Dodaj utakmicu
          </Button>
        </div>

        <div className="grid gap-6">
          {[...(matches || [])].reverse().map((match: any) => (
            <Card key={match.match_id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {match.teams?.join(' vs ') || 'Teams TBD'}
                    </CardTitle>
                    <p className="text-gray-600">
                      {match.round_name}
                      {match.match_date && new Date(match.match_date).getTime() > 0 && ` • ${new Date(match.match_date).toLocaleDateString()}`}
                      {match.match_time && match.match_time.slice(0, 5) !== '00:00' && ` • ${match.match_time.slice(0, 5)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getStatusColor(match.status)} text-white`}>
                      {getStatusIcon(match.status)}
                      <span className="ml-1">{match.status}</span>
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingMatch(match)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteMatch(
                        match.match_id,
                        `${match.teams?.join(' vs ') || 'Teams TBD'} - ${match.round_name}`
                      )}
                      disabled={deleteMatchMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/admin/match/${match.match_id}/edit`)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Players
                  </Button>
                  
                  {match.status === 'zakazana' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(match.match_id, 'uživo')}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Match
                    </Button>
                  )}
                  
                  {match.status === 'uživo' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => navigate(`/admin/match/${match.match_id}/live`)}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Live Control
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(match.match_id, 'odigrano')}
                        disabled={updateStatusMutation.isPending}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        End Match
                      </Button>
                    </>
                  )}
                  
                  {match.status === 'odigrano' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/admin/match/${match.match_id}/live`)}
                    >
                      View Details
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {showAddMatch && (
          <AddMatchDialog
            open={showAddMatch}
            onClose={() => setShowAddMatch(false)}
            defaultYear={activeYear ?? new Date().getFullYear()}
          />
        )}

        <EditMatchDialog
          match={editingMatch}
          open={!!editingMatch}
          onClose={() => setEditingMatch(null)}
        />
      </div>
    </div>
  );
};

export default AdminMatches;
