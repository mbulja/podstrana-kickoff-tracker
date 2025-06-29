
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Building } from 'lucide-react';
import { getImageUrl } from '@/lib/api';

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
  const [imageLoading, setImageLoading] = useState(true);

  const handleImageError = (e: any) => {
    console.log('❌ Sponsor image failed to load:', sponsor.logo_url);
    console.log('🔗 Attempted URL:', getImageUrl(sponsor.logo_url, 'sponsors-photos'));
    console.log('📱 User agent:', navigator.userAgent);
    console.log('🌐 Current URL:', window.location.href);
    console.log('📋 Error details:', e);
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    console.log('✅ Sponsor image loaded successfully:', sponsor.logo_url);
    console.log('🔗 Final URL used:', getImageUrl(sponsor.logo_url, 'sponsors-photos'));
    console.log('📱 User agent:', navigator.userAgent);
    setImageError(false);
    setImageLoading(false);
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
    if (!tier) return 'h-80 text-sm';
    
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'h-96 text-xl';
      case 'silver':
        return 'h-88 text-lg';
      case 'bronze':
        return 'h-84 text-base';
      default:
        return 'h-80 text-sm';
    }
  };

  const sponsorImageUrl = sponsor.logo_url ? getImageUrl(sponsor.logo_url, 'sponsors-photos') : null;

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

        {sponsorImageUrl && !imageError ? (
          <div className={`mb-4 flex items-center justify-center bg-gray-50 rounded-lg ${getTierSize(sponsor.tier)}`}>
            {imageLoading && (
              <div className="text-center text-gray-500">
                <Building className="w-12 h-12 mx-auto mb-2 animate-pulse" />
                <p>Loading...</p>
              </div>
            )}
            <img 
              src={sponsorImageUrl} 
              alt={sponsor.name}
              className={`max-w-full max-h-full object-contain p-4 ${imageLoading ? 'hidden' : 'block'}`}
              onError={handleImageError}
              onLoad={handleImageLoad}
              crossOrigin="anonymous"
              loading="lazy"
            />
          </div>
        ) : (
          <div className={`mb-4 flex items-center justify-center bg-gray-200 rounded-lg ${getTierSize(sponsor.tier)}`}>
            <div className="text-center text-gray-500">
              <Building className="w-12 h-12 mx-auto mb-2" />
              <p>No logo available</p>
              {sponsor.logo_url && imageError && (
                <div className="mt-2 text-xs text-red-500">
                  <p>Failed to load: {sponsor.logo_url}</p>
                  <p>URL: {sponsorImageUrl}</p>
                  <p>Check console for details</p>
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
