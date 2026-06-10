import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import SponsorCard from './SponsorCard';
import { Heart } from 'lucide-react';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TIER_CONFIG = {
  gold:   { label: 'Zlatni sponzori',   color: 'rgb(245,138,102)', cols: 'md:grid-cols-2 xl:grid-cols-3' },
  silver: { label: 'Srebrni sponzori',  color: 'rgb(130,187,202)', cols: 'md:grid-cols-2 xl:grid-cols-3' },
  bronze: { label: 'Brončani sponzori', color: 'rgb(20,40,80)',    cols: 'md:grid-cols-2 xl:grid-cols-4' },
  other:  { label: 'Sponzori',          color: 'rgb(100,120,140)', cols: 'md:grid-cols-2 xl:grid-cols-4' },
};

const TIER_ORDER = ['gold', 'silver', 'bronze', 'other'] as const;

const SponsorsSection = () => {
  const { selectedYear } = useTournamentSeason();
  const { data: sponsors = [], isLoading } = useQuery({
    queryKey: ['sponsors', selectedYear],
    queryFn: () => apiClient.get(api.public.getSponsors(selectedYear)),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const grouped = TIER_ORDER.reduce((acc, tier) => {
    acc[tier] = (sponsors as any[]).filter(s => {
      const t = (s.tier || '').toLowerCase();
      if (tier === 'other') return !['gold', 'silver', 'bronze'].includes(t);
      return t === tier;
    });
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div>
      {/* Hero */}
      <div
        className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgb(20,40,80) 0%, rgb(10,25,60) 100%)' }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 50%, rgb(130,187,202) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgb(245,138,102) 0%, transparent 50%)',
          }}
        />
        <div className="container mx-auto px-4 py-16 text-center relative z-10">
          <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: 'rgb(130,187,202)' }}>
            Malonogometni turnir Podstrana
          </p>
          <h1 className="text-5xl font-black text-white mb-4">Naši sponzori</h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'rgb(180,210,220)' }}>
            Zahvaljujemo svim sponzorima koji godinama podržavaju ovaj turnir
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-52 animate-pulse" />
            ))}
          </div>
        ) : sponsors.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-400">Trenutno nema sponzora.</p>
          </div>
        ) : (
          <div className="space-y-14">
            {TIER_ORDER.map((tier) => {
              const list = grouped[tier];
              if (!list.length) return null;
              const cfg = TIER_CONFIG[tier];
              return (
                <div key={tier}>
                  {/* Tier heading */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-1 h-8 rounded-full" style={{ backgroundColor: cfg.color }} />
                    <h2 className="text-xl font-black uppercase tracking-widest" style={{ color: 'rgb(20,40,80)' }}>
                      {cfg.label}
                    </h2>
                    <div className="flex-1 h-px" style={{ backgroundColor: 'rgb(230,235,240)' }} />
                  </div>

                  <div className={`grid grid-cols-1 ${cfg.cols} gap-6`}>
                    {list.map((sponsor: any) => (
                      <SponsorCard key={sponsor.sponsor_id} sponsor={sponsor} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Thank-you footer */}
      <div
        className="py-14"
        style={{ background: 'linear-gradient(135deg, rgb(20,40,80) 0%, rgb(10,25,60) 100%)' }}
      >
        <div className="container mx-auto px-4 text-center">
          <Heart className="w-10 h-10 mx-auto mb-4" style={{ color: 'rgb(245,138,102)' }} />
          <h2 className="text-2xl font-black text-white mb-2">Postanite sponzor</h2>
          <p className="max-w-md mx-auto" style={{ color: 'rgb(180,210,220)' }}>
            Zanima vas sponzorstvo? Javite nam se putem društvenih mreža.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SponsorsSection;
