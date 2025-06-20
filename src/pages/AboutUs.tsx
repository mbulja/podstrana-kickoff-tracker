
import React from 'react';
import Navigation from '../components/Navigation';
import { Users, Heart, Trophy, Calendar } from 'lucide-react';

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

        {/* Statistics */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Calendar className="w-8 h-8 mx-auto text-blue-600 mb-4" />
            <div className="text-3xl font-bold text-blue-600 mb-2">5</div>
            <div className="text-gray-600">Godina Održavanja</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Trophy className="w-8 h-8 mx-auto text-green-600 mb-4" />
            <div className="text-3xl font-bold text-green-600 mb-2">24</div>
            <div className="text-gray-600">Timova Ove Godine</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Users className="w-8 h-8 mx-auto text-purple-600 mb-4" />
            <div className="text-3xl font-bold text-purple-600 mb-2">400+</div>
            <div className="text-gray-600">Igrača</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Heart className="w-8 h-8 mx-auto text-red-600 mb-4" />
            <div className="text-3xl font-bold text-red-600 mb-2">15+</div>
            <div className="text-gray-600">Sponzora</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
