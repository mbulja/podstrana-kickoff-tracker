
import React from 'react';
import { getSponsorImageUrl } from '../lib/api';
import { ExternalLink } from 'lucide-react';

interface SponsorCardProps {
  sponsor: {
    sponsor_id: number;
    name: string;
    description?: string;
    logo_url: string;
    website_url?: string;
    tier: string;
  };
}

const SponsorCard: React.FC<SponsorCardProps> = ({ sponsor }) => {
  const logoUrl = getSponsorImageUrl(sponsor.logo_url);
  
  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'gold':
        return 'from-yellow-400 to-yellow-600';
      case 'silver':
        return 'from-gray-300 to-gray-500';
      case 'bronze':
        return 'from-orange-400 to-orange-600';
      default:
        return 'from-blue-400 to-blue-600';
    }
  };

  const handleVisitWebsite = () => {
    if (sponsor.website_url) {
      window.open(sponsor.website_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200">
      {/* Tier Badge */}
      <div className={`inline-block px-3 py-1 rounded-full text-white text-sm font-medium mb-4 bg-gradient-to-r ${getTierColor(sponsor.tier)}`}>
        {sponsor.tier.charAt(0).toUpperCase() + sponsor.tier.slice(1)}
      </div>

      {/* Logo */}
      <div className="flex justify-center mb-4">
        {logoUrl ? (
          <img 
            src={logoUrl} 
            alt={`${sponsor.name} logo`}
            className="h-24 w-auto object-contain rounded-lg"
            onError={(e) => {
              console.error('Error loading sponsor image:', logoUrl);
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400" style={{ display: logoUrl ? 'none' : 'flex' }}>
          <img 
            src="/lovable-uploads/68b732a7-d46d-49b9-832c-d97d546214d3.png" 
            alt="Turnir logo" 
            className="h-16 w-16 object-contain"
          />
        </div>
      </div>

      {/* Sponsor Name */}
      <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
        {sponsor.name}
      </h3>

      {/* Description */}
      {sponsor.description && (
        <p className="text-gray-600 text-center mb-4">
          {sponsor.description}
        </p>
      )}

      {/* Footer with website link */}
      <div className="flex items-center justify-center pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-2 text-blue-600">
          <img 
            src="/lovable-uploads/68b732a7-d46d-49b9-832c-d97d546214d3.png" 
            alt="Turnir logo" 
            className="h-5 w-5 object-contain"
          />
          <span className="text-sm font-medium">Podrška kostur</span>
        </div>
        
        {sponsor.website_url && (
          <button
            onClick={handleVisitWebsite}
            className="ml-auto flex items-center space-x-1 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="text-sm">Posjeti</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default SponsorCard;
