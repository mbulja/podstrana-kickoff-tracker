import React from 'react';
import Navigation from '../components/Navigation';
import { Users, Heart, Trophy, Calendar } from 'lucide-react';

const AboutUs = () => {
  const organizers = [
    {
      name: "Marko Petrović",
      role: "Direktor Turnira",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
      description: "Vodi organizaciju već 5. uzastopnu godinu"
    },
    {
      name: "Ana Marić",
      role: "Koordinatorica Logistike",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=200&h=200&fit=crop",
      description: "Osigurava da sve prolazi glatko"
    },
    {
      name: "Josip Kovač",
      role: "Koordinator Sudaca",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
      description: "Upravlja svim sučenjima utakmica"
    }
  ];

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
              src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=400&fit=crop"
              alt="Povijest turnira"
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

        {/* Organizers */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Upoznajte Naš Tim</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {organizers.map((organizer, index) => (
              <div key={index} className="text-center">
                <img
                  src={organizer.image}
                  alt={organizer.name}
                  className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="text-xl font-bold text-gray-800 mb-2">{organizer.name}</h3>
                <div className="text-blue-600 font-medium mb-3">{organizer.role}</div>
                <p className="text-gray-600">{organizer.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
