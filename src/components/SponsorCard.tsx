
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Building } from 'lucide-react';

interface SponsorCardProps {
  sponsor: {
    sponsor_id: number;
    name: string;
    description?: string;
    logo_url: string;
    website_url?: string;
    tier?: string;
  };
}

const SponsorCard: React.FC<SponsorCardProps> = ({ sponsor }) => {
  const [imageError, setImageError] = useState(false);

  // Helper function to get the correct image URL - updated for sponsors-photos directory
  const getImageUrl = (logoUrl: string) => {
    if (!logoUrl) return null;
    
    console.log('Processing sponsor image path:', logoUrl);
    
    // If it's already a full URL, use it as is
    if (logoUrl.startsWith('http')) return logoUrl;
    
    // If it starts with /public, we need to construct the backend URL
    if (logoUrl.startsWith('/public')) {
      const backendUrl = 'http://localhost:5000';
      const fullUrl = `${backendUrl}${logoUrl}`;
      console.log('Constructed sponsor URL:', fullUrl);
      return fullUrl;
    }
    
    // For relative paths, assume they are in public/sponsors-photos directory
    if (!logoUrl.startsWith('/')) {
      const backendUrl = 'http://localhost:5000';
      const fullUrl = `${backendUrl}/public/sponsors-photos/${logoUrl}`;
      console.log('Constructed sponsor URL from relative path:', fullUrl);
      return fullUrl;
    }
    
    return logoUrl;
  };

  const handleImageError = () => {
    console.log('Sponsor image failed to load:', sponsor.logo_url);
    console.log('Attempted URL:', getImageUrl(sponsor.logo_url));
    setImageError(true);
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

  const getTierSize = (tier?: string) => {
    if (!tier) return 'h-40 text-sm';
    
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'h-56 text-xl';
      case 'silver':
        return 'h-48 text-lg';
      case 'bronze':
        return 'h-44 text-base';
      default:
        return 'h-40 text-sm';
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-900">{sponsor.name}</h3>
          {sponsor.tier && (
            <Badge className={getTierColor(sponsor.tier)}>
              {sponsor.tier}
            </Badge>
          )}
        </div>

        {sponsor.logo_url && !imageError ? (
          <div className={`mb-4 flex items-center justify-center bg-gray-50 rounded-lg ${getTierSize(sponsor.tier)}`}>
            <img 
              src={getImageUrl(sponsor.logo_url)} 
              alt={sponsor.name}
              className="max-w-full max-h-full object-contain p-4"
              onError={handleImageError}
              onLoad={() => {
                console.log('Sponsor image loaded successfully:', sponsor.logo_url);
                console.log('Final URL used:', getImageUrl(sponsor.logo_url));
              }}
            />
          </div>
        ) : (
          <div className={`mb-4 flex items-center justify-center bg-gray-200 rounded-lg ${getTierSize(sponsor.tier)}`}>
            <div className="text-center text-gray-500">
              <Building className="w-12 h-12 mx-auto mb-2" />
              <p>No logo available</p>
              {sponsor.logo_url && imageError && (
                <div className="mt-2 text-xs">
                  <p>Failed to load: {sponsor.logo_url}</p>
                  <p>Attempted URL: {getImageUrl(sponsor.logo_url)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {sponsor.description && (
          <p className="text-gray-600 mb-4 text-sm leading-relaxed">
            {sponsor.description}
          </p>
        )}

        {sponsor.website_url && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.open(sponsor.website_url, '_blank')}
            className="w-full"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Visit Website
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default SponsorCard;
