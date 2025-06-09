
import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Heart, Users } from 'lucide-react';

const Sponsors = () => {
  const sponsors = [
    {
      id: 1,
      name: "Local Restaurant Dalmacija",
      logo: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=200&fit=crop",
      category: "Gold Sponsor",
      description: "Supporting local football for over 20 years"
    },
    {
      id: 2,
      name: "Podstrana Municipality",
      logo: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&h=200&fit=crop",
      category: "Official Partner",
      description: "Proud supporter of community sports"
    },
    {
      id: 3,
      name: "Split Sports Center",
      logo: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop",
      category: "Equipment Partner",
      description: "Providing quality sports equipment"
    },
    {
      id: 4,
      name: "Adriatic Bank",
      logo: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=200&fit=crop",
      category: "Silver Sponsor",
      description: "Banking on local talent"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Heart className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Our Sponsors</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Special thanks to our amazing sponsors who make this tournament possible
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {sponsors.map((sponsor) => (
            <div key={sponsor.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <img
                src={sponsor.logo}
                alt={sponsor.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="text-sm text-blue-600 font-medium mb-2">{sponsor.category}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{sponsor.name}</h3>
                <p className="text-gray-600">{sponsor.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <Trophy className="w-12 h-12 mx-auto text-blue-600 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Become a Sponsor</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Join our community of supporters and help us make this tournament even better. 
            Contact us to learn about sponsorship opportunities.
          </p>
          <div className="flex justify-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">500+</div>
              <div className="text-gray-600">Participants</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1000+</div>
              <div className="text-gray-600">Spectators</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">24</div>
              <div className="text-gray-600">Teams</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sponsors;
