import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Building } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import AddSponsorDialog from '@/components/admin/AddSponsorDialog';
import ImageUpload from '@/components/admin/ImageUpload';

const AdminSponsors = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddSponsor, setShowAddSponsor] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [editingSponsor, setEditingSponsor] = useState<number | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const { data: sponsors, isLoading } = useQuery({
    queryKey: ['admin-sponsors'],
    queryFn: () => apiClient.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/public/sponsors`)
  });

  // Updated image URL function to match other components
  const getImageUrl = (logoUrl: string) => {
    console.log('🔍 Admin Sponsors - Processing image path:', logoUrl);
    
    if (!logoUrl) {
      console.log('❌ Admin Sponsors - No image path provided');
      return null;
    }
    
    // If it's already a full URL, use it
    if (logoUrl.startsWith('http')) {
      console.log('✅ Admin Sponsors - Using full URL:', logoUrl);
      return logoUrl;
    }
    
    // If it starts with /, it's the new format from backend
    if (logoUrl.startsWith('/')) {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const fullUrl = `${backendUrl}/public${logoUrl}`;
      console.log('✅ Admin Sponsors - Constructed backend URL:', fullUrl);
      return fullUrl;
    }
    
    // Fallback for old format - just filename
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const fullUrl = `${backendUrl}/public/sponsors-photos/${logoUrl}`;
    console.log('✅ Admin Sponsors - Constructed fallback URL:', fullUrl);
    return fullUrl;
  };

  const handleImageError = (sponsorId: number, originalPath: string) => {
    console.log('❌ Admin - Sponsor image failed to load:', originalPath);
    console.log('🔗 Admin - Attempted URL:', getImageUrl(originalPath));
    setImageErrors(prev => ({ ...prev, [sponsorId]: true }));
  };

  const handleImageLoad = (sponsorId: number, originalPath: string) => {
    console.log('✅ Admin - Sponsor image loaded successfully:', originalPath);
    console.log('🔗 Admin - Final URL used:', getImageUrl(originalPath));
    // Remove from error state if it was there
    setImageErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[sponsorId];
      return newErrors;
    });
  };

  const updateSponsorMutation = useMutation({
    mutationFn: ({ sponsorId, data }: { sponsorId: number; data: any }) =>
      apiClient.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/sponsors/${sponsorId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-sponsors'] });
      toast({
        title: "Success",
        description: "Sponsor updated successfully"
      });
      setEditingSponsor(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update sponsor",
        variant: "destructive"
      });
    }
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

  const handleLogoUpdate = (sponsorId: number, newLogoPath: string) => {
    const sponsor = sponsors?.find((s: any) => s.sponsor_id === sponsorId);
    if (sponsor) {
      updateSponsorMutation.mutate({
        sponsorId,
        data: {
          ...sponsor,
          logo_url: newLogoPath
        }
      });
    }
  };

  const handleTierUpdate = (sponsorId: number, newTier: string) => {
    const sponsor = sponsors?.find((s: any) => s.sponsor_id === sponsorId);
    if (sponsor) {
      updateSponsorMutation.mutate({
        sponsorId,
        data: {
          ...sponsor,
          tier: newTier
        }
      });
    }
  };

  const getTierColor = (tier?: string) => {
    if (!tier) return 'bg-gray-200 text-gray-800';
    
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'bg-yellow-500 text-white';
      case 'silver':
        return 'bg-gray-400 text-white';
      case 'bronze':
        return 'bg-orange-600 text-white';
      default:
        return 'bg-gray-200 text-gray-800';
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
            <p className="text-gray-600 mt-2">Manage tournament sponsors and upload logos</p>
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
                  <div className="flex-1">
                    <CardTitle className="text-lg">{sponsor.name}</CardTitle>
                    {sponsor.tier && (
                      <Badge className={`mt-2 ${getTierColor(sponsor.tier)}`}>
                        {sponsor.tier}
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingSponsor(editingSponsor === sponsor.sponsor_id ? null : sponsor.sponsor_id)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {editingSponsor === sponsor.sponsor_id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Tier</label>
                      <Select 
                        value={sponsor.tier || 'bronze'} 
                        onValueChange={(value) => handleTierUpdate(sponsor.sponsor_id, value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gold">Gold</SelectItem>
                          <SelectItem value="silver">Silver</SelectItem>
                          <SelectItem value="bronze">Bronze</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <ImageUpload
                      label="Update Sponsor Logo"
                      folder="sponsors-photos"
                      currentImage={sponsor.logo_url}
                      onImageUploaded={(imagePath) => handleLogoUpdate(sponsor.sponsor_id, imagePath)}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingSponsor(null)}
                    >
                      Done
                    </Button>
                  </div>
                ) : (
                  <>
                    {sponsor.logo_url && !imageErrors[sponsor.sponsor_id] ? (
                      <div className="mb-4">
                        <img 
                          src={getImageUrl(sponsor.logo_url)} 
                          alt={sponsor.name}
                          className="w-full h-32 object-contain bg-gray-50 rounded border"
                          onError={() => handleImageError(sponsor.sponsor_id, sponsor.logo_url)}
                          onLoad={() => handleImageLoad(sponsor.sponsor_id, sponsor.logo_url)}
                        />
                      </div>
                    ) : (
                      <div className="w-full h-32 bg-gray-200 rounded flex items-center justify-center mb-4">
                        <div className="text-center text-gray-500">
                          <Building className="w-8 h-8 mx-auto mb-1" />
                          <p className="text-xs">No logo available</p>
                          {sponsor.logo_url && imageErrors[sponsor.sponsor_id] && (
                            <div className="mt-1 text-xs text-red-500">
                              <p>Failed to load</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mt-4">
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
                  </>
                )}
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
