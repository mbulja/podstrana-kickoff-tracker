
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, ExternalLink } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import AddSponsorDialog from '@/components/admin/AddSponsorDialog';

const AdminSponsors = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddSponsor, setShowAddSponsor] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const { data: sponsors, isLoading } = useQuery({
    queryKey: ['admin-sponsors'],
    queryFn: () => apiClient.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/public/sponsors`)
  });

  const deleteSponsorMutation = useMutation({
    mutationFn: (sponsorId: number) =>
      apiClient.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/sponsors/${sponsorId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-sponsors'] });
      toast({
        title: "Success",
        description: "Sponsor deleted successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete sponsor",
        variant: "destructive"
      });
    }
  });

  const handleDeleteSponsor = (sponsorId: number, sponsorName: string) => {
    if (confirm(`Are you sure you want to delete sponsor "${sponsorName}"?`)) {
      deleteSponsorMutation.mutate(sponsorId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading sponsors...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sponsor Management</h1>
            <p className="text-gray-600 mt-2">Manage tournament sponsors and partners</p>
          </div>
          <Button onClick={() => setShowAddSponsor(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Sponsor
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsors?.map((sponsor: any) => (
            <Card key={sponsor.sponsor_id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{sponsor.name}</CardTitle>
                  <Badge variant={sponsor.tier === 'gold' ? 'default' : sponsor.tier === 'silver' ? 'secondary' : 'outline'}>
                    {sponsor.tier}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {sponsor.logo_url && (
                  <div className="mb-4">
                    <img 
                      src={sponsor.logo_url} 
                      alt={sponsor.name}
                      className="w-full h-24 object-contain bg-gray-50 rounded"
                    />
                  </div>
                )}
                
                {sponsor.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {sponsor.description}
                  </p>
                )}

                <div className="flex gap-2 mt-4">
                  {sponsor.website_url && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.open(sponsor.website_url, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Website
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteSponsor(sponsor.sponsor_id, sponsor.name)}
                    disabled={deleteSponsorMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sponsors?.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sponsors yet</h3>
            <p className="text-gray-600 mb-4">Add your first sponsor to get started</p>
            <Button onClick={() => setShowAddSponsor(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Sponsor
            </Button>
          </div>
        )}

        {showAddSponsor && (
          <AddSponsorDialog 
            open={showAddSponsor} 
            onClose={() => setShowAddSponsor(false)} 
          />
        )}
      </div>
    </div>
  );
};

export default AdminSponsors;
