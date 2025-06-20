
import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Calendar } from 'lucide-react';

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
              <div className="bg-blue-600 text-white p-6">
                <div className="flex items-center justify-center gap-3">
                  <Calendar className="w-8 h-8" />
                  <h2 className="text-4xl font-bold">{yearData.year}</h2>
                </div>
              </div>
              
              <div className="p-6">
                {yearData.veteran ? (
                  // Layout for years with both senior and veteran champions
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
                        <Trophy className="w-6 h-6 text-green-600" />
                        <h3 className="text-xl font-bold text-green-600">Veterani prvak</h3>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
                        <div className="text-2xl mb-2">🏆</div>
                        <div className="font-bold text-gray-800 text-lg">{yearData.veteran}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Layout for years with only senior champion
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Trophy className="w-6 h-6 text-blue-600" />
                      <h3 className="text-xl font-bold text-blue-600">Prvak turnira</h3>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-6 border-2 border-blue-200 max-w-md mx-auto">
                      <div className="text-3xl mb-3">🏆</div>
                      <div className="font-bold text-gray-800 text-xl">{yearData.senior}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Social Media Links - matching homepage */}
        <footer className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white py-12 relative overflow-hidden mt-16 rounded-3xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-4 drop-shadow-md">Pratite nas</h3>
              <p className="text-gray-300 mb-6 drop-shadow-sm">Ostanite u kontaktu i pratite sve novosti turnira</p>
              
              {/* Social Media Links */}
              <div className="flex justify-center gap-6 mb-8">
                <a 
                  href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-blue-600 hover:bg-blue-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
                >
                  <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.instagram.com/malonogometni_turnir_podstrana/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
                >
                  <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323C5.902 8.246 7.053 7.756 8.35 7.756s2.448.49 3.323 1.297c.897.897 1.388 2.048 1.388 3.345s-.49 2.448-1.297 3.323c-.897.897-2.048 1.388-3.345 1.388zm7.718 0c-1.297 0-2.448-.49-3.323-1.297-.897-.897-1.388-2.048-1.388-3.345s.49-2.448 1.297-3.323c.897-.897 2.048-1.388 3.345-1.388s2.448.49 3.323 1.297c.897.897 1.388 2.048 1.388 3.345s-.49 2.448-1.297 3.323c-.897.897-2.048 1.388-3.345 1.388z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.tiktok.com/@malonogometni.tur" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group bg-slate-800 hover:bg-slate-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
                >
                  <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PastWinners;
