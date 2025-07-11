
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Building } from 'lucide-react';
import { getSponsorImageUrl } from '@/lib/api';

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
    console.log('🔗 Attempted URL:', getSponsorImageUrl(sponsor.logo_url));
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    console.log('✅ Sponsor image loaded successfully:', sponsor.logo_url);
    console.log('🔗 Final URL used:', getSponsorImageUrl(sponsor.logo_url));
    setImageError(false);
    setImageLoading(false);
  };

  // Preload image to improve loading experience
  React.useEffect(() => {
    if (sponsor.logo_url) {
      const sponsorImageUrl = getSponsorImageUrl(sponsor.logo_url);
      if (sponsorImageUrl) {
        const img = new Image();
        img.onload = () => {
          console.log('🚀 Preloaded sponsor image:', sponsor.name);
          setImageLoading(false);
        };
        img.onerror = () => {
          console.log('❌ Failed to preload sponsor image:', sponsor.name);
          setImageError(true);
          setImageLoading(false);
        };
        img.src = sponsorImageUrl;
      }
    } else {
      setImageLoading(false);
    }
  }, [sponsor.logo_url, sponsor.name]);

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
    if (!tier) return 'h-32 text-sm';
    
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'h-40 text-xl';
      case 'silver':
        return 'h-36 text-lg';
      case 'bronze':
        return 'h-32 text-base';
      default:
        return 'h-32 text-sm';
    }
  };

  const sponsorImageUrl = sponsor.logo_url ? getSponsorImageUrl(sponsor.logo_url) : null;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-br from-background to-background/80 border-2 hover:border-primary/20">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3 min-h-[2.5rem]">
          <h3 className="text-lg font-bold text-foreground leading-tight pr-2 flex-1">{sponsor.name}</h3>
          {sponsor.tier && (
            <Badge className={`${getTierColor(sponsor.tier)} flex-shrink-0 shadow-md`}>
              {sponsor.tier}
            </Badge>
          )}
        </div>

        {/* Image container with loading state */}
        <div className={`mb-3 flex items-center justify-center bg-muted/30 rounded-lg ${getTierSize(sponsor.tier)} relative overflow-hidden border border-border/50`}>
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse">
              <div className="text-center text-gray-500">
                <Building className="w-12 h-12 mx-auto mb-2 animate-pulse" />
                <p className="text-sm">Loading...</p>
              </div>
            </div>
          )}
          
          {sponsorImageUrl && !imageError ? (
            <img 
              src={sponsorImageUrl} 
              alt={sponsor.name}
              className={`max-w-full max-h-full object-contain p-4 transition-opacity duration-300 ${
                imageLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onError={handleImageError}
              onLoad={handleImageLoad}
              loading="eager"
              style={{ 
                minHeight: imageLoading ? '0' : 'auto',
                display: imageLoading ? 'none' : 'block'
              }}
            />
          ) : (
            !imageLoading && (
              <div className="text-center text-gray-500">
                <Building className="w-12 h-12 mx-auto mb-2" />
                <p>No logo available</p>
                {sponsor.logo_url && imageError && (
                  <div className="mt-2 text-xs text-red-500">
                    <p>Failed to load logo</p>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {sponsor.description && (
          <p className="text-muted-foreground mb-3 text-sm leading-relaxed line-clamp-3">
            {sponsor.description}
          </p>
        )}

        {sponsor.website_url && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.open(sponsor.website_url, '_blank')}
            className="w-full hover:bg-primary hover:text-primary-foreground transition-colors"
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
