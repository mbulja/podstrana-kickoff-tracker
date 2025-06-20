
import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Calendar, Users, Award } from 'lucide-react';

const PastWinners = () => {
  const seniorsWinners = [
    { year: 2024, winner: "BILI 9 PRISKA MED" },
    { year: 2023, winner: "CESTOGRADNJA" },
    { year: 2022, winner: "INEL" },
    { year: 2021, winner: "INEL" },
    { year: 2019, winner: "CB FARAON" },
    { year: 2018, winner: "M CAFFE PODSTRANA" },
    { year: 2017, winner: "MADUNIĆ BUS" },
    { year: 2016, winner: "HERCEGOVAC VISOKO POTKROVLJE" },
    { year: 2015, winner: "MADUNIĆ BUS" },
    { year: 2014, winner: "GENOA HNS" },
    { year: 2013, winner: "KONOBA ARGOLA" },
    { year: 2012, winner: "VISOKO POTKROVLJE HERCEGOVAC" },
    { year: 2011, winner: "ZLATKO CELENT" },
    { year: 2010, winner: "SVETI JOSIP" },
    { year: 2009, winner: "KONOBA DALMATINO" },
    { year: 2008, winner: "PRAKTIKA" },
    { year: 2007, winner: "GUJ SLIVNO" }
  ];

  const veteransWinners = [
    { year: 2024, winner: "PODSTRANA" },
    { year: 2023, winner: "CB LEONARDA" },
    { year: 2022, winner: "CB LEONARDA" },
    { year: 2021, winner: "PODSTRANA" },
    { year: 2019, winner: "SINTAKSA" },
    { year: 2018, winner: "PODSTRANA ATT SUZUKI" }
  ];

  const categoryNames = {
    seniors: "Seniori",
    veterans: "Veterani"
  };

  const categoryIcons = {
    seniors: Trophy,
    veterans: Users
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-green-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-purple-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 right-10 w-28 h-28 bg-yellow-500 rounded-full blur-3xl"></div>
      </div>
      
      <Navigation />
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="text-center mb-12">
          <Trophy className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Hall of Fame</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pogledajte sve prvake našeg turnira kroz godine
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Seniori Champions */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8" />
                <h2 className="text-3xl font-bold">Seniori prvaci</h2>
              </div>
              <p className="text-blue-100 mt-2">2007 - 2024</p>
            </div>
            
            <div className="p-6 max-h-96 overflow-y-auto">
              <div className="space-y-4">
                {seniorsWinners.map((yearData) => (
                  <div key={yearData.year} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl font-bold text-blue-600">{yearData.year}</div>
                        <div className="text-xl">🏆</div>
                      </div>
                      <div className="font-bold text-gray-800 text-right">{yearData.winner}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Veterani Champions */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-green-800 text-white p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8" />
                <h2 className="text-3xl font-bold">Veterani prvaci</h2>
              </div>
              <p className="text-green-100 mt-2">2018 - 2024</p>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                {veteransWinners.map((yearData) => (
                  <div key={yearData.year} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl font-bold text-green-600">{yearData.year}</div>
                        <div className="text-xl">🏆</div>
                      </div>
                      <div className="font-bold text-gray-800 text-right">{yearData.winner}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tournament Legacy */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8 mt-12 border border-white/20">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Nasleđe Turnira</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">17</div>
              <div className="text-gray-600">Godina seniori</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">6</div>
              <div className="text-gray-600">Godina veterani</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">350+</div>
              <div className="text-gray-600">Postignutih golova</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600 mb-2">80+</div>
              <div className="text-gray-600">Timova sudjelovalo</div>
            </div>
          </div>
        </div>

        {/* Footer decoration */}
        <div className="mt-16 text-center">
          <div className="flex justify-center items-center gap-4 text-gray-400 mb-8">
            <Trophy className="w-8 h-8" />
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent w-32"></div>
            <Award className="w-8 h-8" />
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent w-32"></div>
            <Trophy className="w-8 h-8" />
          </div>
          <p className="text-gray-500 text-sm italic">
            "Tradicija koja povezuje generacije košarkaša"
          </p>
        </div>
      </div>
    </div>
  );
};

export default PastWinners;
