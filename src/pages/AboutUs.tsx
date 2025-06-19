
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
          <h1 className="text-4xl font-bold text-gray-800 mb-4">O Nama</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Saznajte više o ljudima i priči iza najvoljenijeg nogometnog turnira u Podstrani
          </p>
        </div>

        {/* Our Story */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Naša Priča</h2>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-gray-600 mb-4">
                Nogometni turnir Podstrana počeo je 2021. godine kao mala lokalna inicijativa 
                koja je trebala okupiti ljubitelje nogometa. Ono što je počelo s tek 8 timova 
                sada je naraslo u najočekivaniji godišnji sportski događaj u regiji.
              </p>
              <p className="text-gray-600 mb-4">
                Naš turnir slavi ne samo nogomet, već i zajednički duh, prijateljstvo 
                i prekrasnu igru koja nas sve ujedinjuje. Od veterana do iskusnih igrača, 
                svatko pronalazi svoje mjesto na našim terenima.
              </p>
              <p className="text-gray-600">
                Danas ponosno ugošćujemo 24 tima kroz tri kategorije, stvarajući uspomene 
                koje traju cijeli život, a istovremeno održavamo natjecateljski duh živ.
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
