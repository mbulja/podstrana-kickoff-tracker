
import React, { useState } from 'react';
import { Calendar, Clock, Users, Trophy } from 'lucide-react';

const MatchesList = () => {
  const [activeTab, setActiveTab] = useState('today');

  const matches = {
    today: [
      {
        id: 1,
        homeTeam: "Podstrana United",
        awayTeam: "Coastal Warriors",
        time: "16:00",
        category: "Seniors",
        status: "live",
        homeScore: 2,
        awayScore: 1,
        minute: "67'"
      },
      {
        id: 2,
        homeTeam: "Veterans FC",
        awayTeam: "Old School",
        time: "18:00",
        category: "Veterans",
        status: "upcoming",
        homeScore: 0,
        awayScore: 0
      },
      {
        id: 3,
        homeTeam: "Heroes United",
        awayTeam: "Legacy Team",
        time: "20:00",
        category: "War Veterans",
        status: "upcoming",
        homeScore: 0,
        awayScore: 0
      }
    ],
    yesterday: [
      {
        id: 4,
        homeTeam: "Sea Eagles",
        awayTeam: "Mountain Lions",
        time: "16:00",
        category: "Seniors",
        status: "finished",
        homeScore: 3,
        awayScore: 2
      },
      {
        id: 5,
        homeTeam: "Golden Age",
        awayTeam: "Experience FC",
        time: "18:00",
        category: "Veterans",
        status: "finished",
        homeScore: 1,
        awayScore: 4
      },
      {
        id: 6,
        homeTeam: "Honor Guard",
        awayTeam: "Brave Hearts",
        time: "20:00",
        category: "War Veterans",
        status: "finished",
        homeScore: 0,
        awayScore: 2
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-red-500 text-white animate-pulse';
      case 'finished': return 'bg-green-500 text-white';
      case 'upcoming': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Seniors': return 'bg-blue-100 text-blue-800';
      case 'Veterans': return 'bg-green-100 text-green-800';
      case 'War Veterans': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const MatchCard = ({ match }: { match: any }) => (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-6 cursor-pointer transform hover:scale-105">
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(match.category)}`}>
            {match.category}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
            {match.status === 'live' && match.minute ? `LIVE ${match.minute}` : match.status.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center text-gray-500 text-sm">
          <Clock className="w-4 h-4 mr-1" />
          {match.time}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1 text-center">
          <h3 className="font-semibold text-gray-800 mb-2">{match.homeTeam}</h3>
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
            {match.homeScore}
          </div>
        </div>

        <div className="mx-6 text-gray-400 text-2xl font-light">
          VS
        </div>

        <div className="flex-1 text-center">
          <h3 className="font-semibold text-gray-800 mb-2">{match.awayTeam}</h3>
          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
            {match.awayScore}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('today')}
            className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
              activeTab === 'today'
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Today's Matches
          </button>
          <button
            onClick={() => setActiveTab('yesterday')}
            className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
              activeTab === 'yesterday'
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Yesterday's Results
          </button>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches[activeTab as keyof typeof matches].map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>

      {matches[activeTab as keyof typeof matches].length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No matches scheduled for {activeTab}</p>
        </div>
      )}
    </div>
  );
};

export default MatchesList;
