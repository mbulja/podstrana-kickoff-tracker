import React, { useState, useEffect } from 'react';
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

const TIER_ACCENT: Record<string, string> = {
  gold:   'rgb(245,138,102)',
  silver: 'rgb(130,187,202)',
  bronze: 'rgb(20,40,80)',
};

const SponsorCard: React.FC<SponsorCardProps> = ({ sponsor }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const sponsorImageUrl = sponsor.logo_url ? getSponsorImageUrl(sponsor.logo_url) : null;
  const tier = (sponsor.tier || '').toLowerCase();
  const accent = TIER_ACCENT[tier] || 'rgb(130,187,202)';

  useEffect(() => {
    if (!sponsorImageUrl) { setImageLoading(false); return; }
    const img = new Image();
    img.onload = () => { setImageLoading(false); setImageError(false); };
    img.onerror = () => { setImageLoading(false); setImageError(true); };
    img.src = sponsorImageUrl;
  }, [sponsorImageUrl]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col">
      {/* Accent bar */}
      <div className="h-1" style={{ backgroundColor: accent }} />

      {/* Logo */}
      <div className="flex items-center justify-center px-6 pt-8 pb-4" style={{ minHeight: '9rem' }}>
        {imageLoading && (
          <div className="w-full h-28 bg-gray-100 rounded-xl animate-pulse" />
        )}
        {!imageLoading && sponsorImageUrl && !imageError ? (
          <img
            src={sponsorImageUrl}
            alt={sponsor.name}
            className="max-h-28 max-w-full object-contain"
          />
        ) : !imageLoading && (
          <div className="flex flex-col items-center text-gray-300">
            <Building className="w-12 h-12 mb-1" />
            <span className="text-xs">Nema loga</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-6 pb-6 flex flex-col flex-1">
        <h3 className="font-bold text-base mb-1" style={{ color: 'rgb(20,40,80)' }}>
          {sponsor.name}
        </h3>
        {sponsor.description && (
          <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 mb-3 flex-1">
            {sponsor.description}
          </p>
        )}
        {sponsor.website_url && (
          <a
            href={sponsor.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg transition-opacity hover:opacity-80"
            style={{ backgroundColor: accent, color: tier === 'bronze' ? 'white' : 'rgb(20,40,80)' }}
          >
            <ExternalLink className="w-3 h-3" />
            Posjeti web
          </a>
        )}
      </div>
    </div>
  );
};

export default SponsorCard;
