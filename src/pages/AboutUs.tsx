
import React from 'react';
import Navigation from '../components/Navigation';
import { Users, Heart, Trophy, Calendar, Facebook, Instagram } from 'lucide-react';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Users className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">O turniru</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Saznajte priču iza malonogometnog turnira u Podstrani
          </p>
        </div>

        {/* Statistics - Moved here after title */}
        <div className="flex justify-center mb-16">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border border-gray-100 max-w-md">
            <Calendar className="w-16 h-16 mx-auto text-blue-600 mb-6 drop-shadow-md" />
            <div className="text-5xl font-bold text-blue-600 mb-4">18</div>
            <div className="text-xl text-gray-600 font-medium">Godina održavanja</div>
          </div>
        </div>

        {/* Our Story */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Naša priča</h2>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-gray-600 mb-4">
                Malonogometni turnir Podstrana 2025, koji se već 18 godina održava u čast svetog Ante – zaštitnika općine Podstrana – postao je prepoznatljiv simbol zajedništva, sporta i sjećanja. Turnir se igra i na spomen poginulim hrvatskim braniteljima, čuvajući uspomenu na njihovu žrtvu i povezujući generacije kroz fair play i zajedničke vrijednosti.
              </p>
              <p className="text-gray-600 mb-4">
                Kroz godine, Podstrana 2025 je izrastao u najdužu i najposjećeniju manifestaciju u Podstrani, okupljajući brojne natjecatelje, navijače i ljubitelje malog nogometa iz cijele regije. Njegov tradicionalni karakter, snažna emocija i pozitivna atmosfera čine ga posebnim događajem kojem se svi s radošću vraćaju.
              </p>
              <p className="text-gray-600">
                Velika zahvala ide svima koji su tijekom svih ovih godina svojim trudom, entuzijazmom i nesebičnom pomoći doprinijeli da turnir dosegne ovu razinu. Bez njih Podstrana 2025 ne bi bila ono što je danas – ponos Podstrane i okupljalište sporta, prijateljstva i poštovanja.
              </p>
            </div>
            <img
              src="/lovable-uploads/eea95a25-25c9-4d18-aa94-6f63cfea39d7.png"
              alt="Podstrana 2025 logo"
              className="rounded-lg shadow-md"
            />
          </div>
        </div>

        {/* Social Media Section - Moved to bottom */}
        <section className="py-16 bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800 text-white relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="container mx-auto px-8 relative z-10">
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-4 drop-shadow-md">Pratite nas</h3>
              <p className="text-gray-300 mb-8 drop-shadow-sm text-lg">Ostanite u kontaktu i pratite sve novosti turnira</p>
              
              {/* Social Media Links */}
              <div className="flex justify-center gap-8">
                <a 
                  href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-blue-600 hover:bg-blue-700 p-6 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 shadow-xl"
                >
                  <Facebook className="w-8 h-8 group-hover:drop-shadow-md" />
                </a>
                <a 
                  href="https://www.instagram.com/malonogometni_turnir_podstrana/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-6 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 shadow-xl"
                >
                  <Instagram className="w-8 h-8 group-hover:drop-shadow-md" />
                </a>
                <a 
                  href="https://www.tiktok.com/@malonogometni.tur" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-slate-800 hover:bg-slate-700 p-6 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 shadow-xl"
                >
                  <svg className="w-8 h-8 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;
