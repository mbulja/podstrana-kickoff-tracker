
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';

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
    if (!tier) return 'h-20 text-sm';
    
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'h-32 text-xl';
      case 'silver':
        return 'h-28 text-lg';
      case 'bronze':
        return 'h-24 text-base';
      default:
        return 'h-20 text-sm';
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

        {sponsor.logo_url && (
          <div className={`mb-4 flex items-center justify-center bg-gray-50 rounded-lg ${getTierSize(sponsor.tier)}`}>
            <img 
              src={sponsor.logo_url} 
              alt={sponsor.name}
              className="max-w-full max-h-full object-contain"
            />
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
