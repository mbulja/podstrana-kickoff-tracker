import React from 'react';
import Navigation from '../components/Navigation';
import { Facebook, Instagram, Calendar } from 'lucide-react';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TOURNAMENT_START_YEAR = 2008;
const DEFAULT_ABOUT_IMAGE = '/lovable-uploads/eea95a25-25c9-4d18-aa94-6f63cfea39d7.png';

const AboutUs = () => {
  const currentYear = new Date().getFullYear();
  const yearsActive = currentYear - TOURNAMENT_START_YEAR + 1;

  const { tournaments } = useTournamentSeason();
  const activeTournament = tournaments.find(t => t.status === 'active') ?? tournaments[0];
  const aboutImage = activeTournament?.about_image_url || DEFAULT_ABOUT_IMAGE;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgb(20,40,80) 0%, rgb(10,25,60) 100%)' }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgb(130,187,202) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgb(245,138,102) 0%, transparent 50%)' }} />
        <div className="container mx-auto px-4 py-20 text-center relative z-10">
          <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: 'rgb(130,187,202)' }}>Malonogometni turnir Podstrana</p>
          <h1 className="text-5xl font-black text-white mb-6">O turniru</h1>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: 'rgb(180,210,220)' }}>
            Priča iza najdugovječnijeg malonogometnog turnira u Podstrani
          </p>
        </div>
      </div>

      {/* Years counter */}
      <div className="flex justify-center -mt-12 relative z-20 px-4">
        <div className="bg-white rounded-3xl shadow-2xl px-16 py-10 text-center border border-gray-100">
          <Calendar className="w-12 h-12 mx-auto mb-4" style={{ color: 'rgb(130,187,202)' }} />
          <div className="text-7xl font-black mb-2" style={{ color: 'rgb(20,40,80)' }}>{yearsActive}</div>
          <div className="text-lg font-semibold text-gray-500 uppercase tracking-widest">godina održavanja</div>
        </div>
      </div>

      {/* Story */}
      <div className="container mx-auto px-4 py-20 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: 'rgb(245,138,102)' }}>Naša priča</p>
            <h2 className="text-4xl font-black mb-6" style={{ color: 'rgb(20,40,80)' }}>Tradicija koja traje</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Malonogometni turnir Podstrana, koji se već {yearsActive} godina održava u čast svetog Ante – zaštitnika općine Podstrana – postao je prepoznatljiv simbol zajedništva, sporta i sjećanja.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              Turnir se igra i na spomen poginulim hrvatskim braniteljima, čuvajući uspomenu na njihovu žrtvu i povezujući generacije kroz fair play i zajedničke vrijednosti.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Kroz godine, turnir je izrastao u najdužu i najposjećeniju manifestaciju u Podstrani, okupljajući brojne natjecatelje, navijače i ljubitelje malog nogometa iz cijele regije.
            </p>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl opacity-20" style={{ background: 'linear-gradient(135deg, rgb(130,187,202), rgb(245,138,102))' }} />
            <img
              src={aboutImage}
              alt="Podstrana logo"
              className="relative rounded-2xl shadow-xl w-full"
            />
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="py-16" style={{ background: 'rgb(248,251,253)' }}>
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <p className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color: 'rgb(245,138,102)' }}>Zašto smo posebni</p>
            <h2 className="text-3xl font-black" style={{ color: 'rgb(20,40,80)' }}>Vrijednosti turnira</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Zajedništvo', desc: 'Svake godine ekipe iz cijele regije dolaze zajedno u duhu sporta i prijateljstva.', color: 'rgb(130,187,202)' },
              { title: 'Tradicija', desc: `${yearsActive} godina kontinuiteta — jedna od najdugovječnijih sportskih manifestacija u Dalmaciji.`, color: 'rgb(245,138,102)' },
              { title: 'Sjećanje', desc: 'Turnir se igra i u počast poginulim hrvatskim braniteljima, čuvajući njihovu uspomenu.', color: 'rgb(20,40,80)' },
            ].map((v) => (
              <div key={v.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="w-1 h-10 rounded-full mb-5" style={{ backgroundColor: v.color }} />
                <h3 className="text-xl font-bold mb-3" style={{ color: 'rgb(20,40,80)' }}>{v.title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Social */}
      <div className="py-20" style={{ background: 'linear-gradient(135deg, rgb(20,40,80) 0%, rgb(10,25,60) 100%)' }}>
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: 'rgb(130,187,202)' }}>Ostanite u kontaktu</p>
          <h2 className="text-3xl font-black text-white mb-8">Pratite nas</h2>
          <div className="flex justify-center gap-6">
            <a
              href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/"
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: 'rgb(24,119,242)' }}
            >
              <Facebook className="w-5 h-5" /> Facebook
            </a>
            <a
              href="https://www.instagram.com/malonogometni_turnir_podstrana/"
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg, rgb(245,138,102), rgb(200,60,100))' }}
            >
              <Instagram className="w-5 h-5" /> Instagram
            </a>
            <a
              href="https://www.tiktok.com/@malonogometni.tur"
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: 'rgb(30,30,40)' }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
              </svg>
              TikTok
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
