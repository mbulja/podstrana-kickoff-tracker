
import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Calendar, Users, Award } from 'lucide-react';

const PastWinners = () => {
  const winners = [
    {
      year: 2024,
      categories: {
        seniors: { winner: "FC Podstrana United", runnerUp: "Dalmatia FC", goalScorer: "Marko Antić (12 golova)" },
        veterans: { winner: "Old Stars Podstrana", runnerUp: "Veterans United", goalScorer: "Ivo Perić (8 golova)" },
        warVeterans: { winner: "Branitelji Split", runnerUp: "HOS Podstrana", goalScorer: "Ante Jurić (6 golova)" }
      }
    },
    {
      year: 2023,
      categories: {
        seniors: { winner: "Mladost Podstrana", runnerUp: "FC Podstrana United", goalScorer: "Luka Božić (15 golova)" },
        veterans: { winner: "Veterani Solin", runnerUp: "Old Stars Podstrana", goalScorer: "Dragan Matić (10 golova)" },
        warVeterans: { winner: "Branitelji Kaštela", runnerUp: "HOS Split", goalScorer: "Miljenko Tomić (9 golova)" }
      }
    },
    {
      year: 2022,
      categories: {
        seniors: { winner: "Split FC Academy", runnerUp: "Mladost Podstrana", goalScorer: "Filip Radić (11 golova)" },
        veterans: { winner: "Old Stars Podstrana", runnerUp: "Veterani Split", goalScorer: "Nikola Savić (7 golova)" },
        warVeterans: { winner: "HOS Podstrana", runnerUp: "Branitelji Split", goalScorer: "Josip Kovač (8 golova)" }
      }
    },
    {
      year: 2021,
      categories: {
        seniors: { winner: "FC Podstrana United", runnerUp: "Dalmatia Youth", goalScorer: "Antonio Đurić (9 golova)" },
        veterans: { winner: "Veterani Podstrana", runnerUp: "Old Boys Split", goalScorer: "Mario Bilić (6 golova)" },
        warVeterans: { winner: "Branitelji Split", runnerUp: "HOS Kaštela", goalScorer: "Željko Matić (5 golova)" }
      }
    }
  ];

  const categoryNames = {
    seniors: "Seniori",
    veterans: "Veterani", 
    warVeterans: "Domobranski Veterani"
  };

  const categoryIcons = {
    seniors: Trophy,
    veterans: Users,
    warVeterans: Award
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Trophy className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Prošli Pobjednici</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Slavimo prvake i legende Nogometnog turnira Podstrana
          </p>
        </div>

        <div className="space-y-8">
          {winners.map((yearData) => (
            <div key={yearData.year} className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8" />
                  <h2 className="text-3xl font-bold">{yearData.year} Prvaci</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  {Object.entries(yearData.categories).map(([category, data]) => {
                    const IconComponent = categoryIcons[category];
                    return (
                      <div key={category} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-4">
                          <IconComponent className="w-6 h-6 text-blue-600" />
                          <h3 className="text-xl font-bold text-gray-800">{categoryNames[category]}</h3>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="text-sm text-gray-600 mb-1">Prvak</div>
                            <div className="font-bold text-green-600 text-lg">🏆 {data.winner}</div>
                          </div>
                          
                          <div>
                            <div className="text-sm text-gray-600 mb-1">Drugoplasiran</div>
                            <div className="font-medium text-gray-700">🥈 {data.runnerUp}</div>
                          </div>
                          
                          <div>
                            <div className="text-sm text-gray-600 mb-1">Najbolji Strijelac</div>
                            <div className="font-medium text-blue-600">⚽ {data.goalScorer}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tournament Legacy */}
        <div className="bg-white rounded-xl shadow-lg p-8 mt-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Nasleđe Turnira</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">16</div>
              <div className="text-gray-600">Ukupno Prvenstava</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">120+</div>
              <div className="text-gray-600">Odigrane Utakmice</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">350+</div>
              <div className="text-gray-600">Postignutih Golova</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600 mb-2">80+</div>
              <div className="text-gray-600">Timova Sudjelovalo</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PastWinners;
