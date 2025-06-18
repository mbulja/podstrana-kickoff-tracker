
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import SponsorCard from './SponsorCard';
import { Building } from 'lucide-react';

const SponsorsSection = () => {
  const { data: sponsorsResponse, isLoading } = useQuery({
    queryKey: ['sponsors'],
    queryFn: () => apiClient.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/public/sponsors`)
  });

  const sponsors = sponsorsResponse?.data || [];

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center">Loading sponsors...</div>
        </div>
      </section>
    );
  }

  if (!sponsors || sponsors.length === 0) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Building className="w-8 h-8 text-blue-600" />
              <h2 className="text-3xl font-bold text-gray-900">Our Sponsors</h2>
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              No sponsors available at the moment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Sort sponsors by tier priority (gold, silver, bronze) - handle undefined/null tiers
  const sortedSponsors = [...sponsors].sort((a, b) => {
    const tierOrder = { gold: 1, silver: 2, bronze: 3 };
    const aTier = a.tier ? tierOrder[a.tier.toLowerCase() as keyof typeof tierOrder] || 4 : 4;
    const bTier = b.tier ? tierOrder[b.tier.toLowerCase() as keyof typeof tierOrder] || 4 : 4;
    return aTier - bTier;
  });

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building className="w-8 h-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Our Sponsors</h2>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We're grateful for the support of our amazing sponsors who make this tournament possible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {sortedSponsors.map((sponsor: any) => (
            <SponsorCard key={sponsor.sponsor_id} sponsor={sponsor} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SponsorsSection;
