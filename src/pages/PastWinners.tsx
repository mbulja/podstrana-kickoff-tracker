
import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Calendar, Users, Award, Facebook, Instagram, Youtube } from 'lucide-react';

const PastWinners = () => {
  const winnersByYear = [
    { year: 2024, senior: "BILI 9 PRISKA MED", veteran: "PODSTRANA" },
    { year: 2023, senior: "CESTOGRADNJA", veteran: "CB LEONARDA" },
    { year: 2022, senior: "INEL", veteran: "CB LEONARDA" },
    { year: 2021, senior: "INEL", veteran: "PODSTRANA" },
    { year: 2019, senior: "CB FARAON", veteran: "SINTAKSA" },
    { year: 2018, senior: "M CAFFE PODSTRANA", veteran: "PODSTRANA ATT SUZUKI" },
    { year: 2017, senior: "MADUNIĆ BUS", veteran: null },
    { year: 2016, senior: "HERCEGOVAC VISOKO POTKROVLJE", veteran: null },
    { year: 2015, senior: "MADUNIĆ BUS", veteran: null },
    { year: 2014, senior: "GENOA HNS", veteran: null },
    { year: 2013, senior: "KONOBA ARGOLA", veteran: null },
    { year: 2012, senior: "VISOKO POTKROVLJE HERCEGOVAC", veteran: null },
    { year: 2011, senior: "ZLATKO CELENT", veteran: null },
    { year: 2010, senior: "SVETI JOSIP", veteran: null },
    { year: 2009, senior: "KONOBA DALMATINO", veteran: null },
    { year: 2008, senior: "PRAKTIKA", veteran: null },
    { year: 2007, senior: "GUJ SLIVNO", veteran: null }
  ];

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

        <div className="max-w-4xl mx-auto space-y-6">
          {winnersByYear.map((yearData) => (
            <div key={yearData.year} className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-white/20">
              <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white p-6">
                <div className="flex items-center justify-center gap-3">
                  <Calendar className="w-8 h-8" />
                  <h2 className="text-4xl font-bold">{yearData.year}</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Seniori prvak */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Trophy className="w-6 h-6 text-blue-600" />
                      <h3 className="text-xl font-bold text-blue-600">Seniori prvak</h3>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                      <div className="text-2xl mb-2">🏆</div>
                      <div className="font-bold text-gray-800 text-lg">{yearData.senior}</div>
                    </div>
                  </div>

                  {/* Veterani prvak */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Users className="w-6 h-6 text-green-600" />
                      <h3 className="text-xl font-bold text-green-600">Veterani prvak</h3>
                    </div>
                    <div className={`rounded-lg p-4 border-2 ${yearData.veteran ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                      {yearData.veteran ? (
                        <>
                          <div className="text-2xl mb-2">🏆</div>
                          <div className="font-bold text-gray-800 text-lg">{yearData.veteran}</div>
                        </>
                      ) : (
                        <>
                          <div className="text-2xl mb-2">-</div>
                          <div className="text-gray-500 italic">Kategorija nije postojala</div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Social Media Links */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">Pratite nas na društvenim mrežama</h2>
          <div className="flex justify-center items-center gap-8">
            <a 
              href="#" 
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/80 hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Facebook className="w-8 h-8 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Facebook</span>
            </a>
            <a 
              href="#" 
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/80 hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Instagram className="w-8 h-8 text-pink-600" />
              <span className="text-sm font-medium text-gray-700">Instagram</span>
            </a>
            <a 
              href="#" 
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/80 hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Youtube className="w-8 h-8 text-red-600" />
              <span className="text-sm font-medium text-gray-700">YouTube</span>
            </a>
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
