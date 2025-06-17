
import React from 'react';
import { Trophy } from 'lucide-react';

const EmptyBracket: React.FC = () => {
  return (
    <div className="text-center py-16 text-gray-500">
      <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-400" />
      <h3 className="text-xl font-semibold mb-2 text-gray-700">No Bracket Available</h3>
      <p className="text-gray-500">The tournament bracket will appear here once matches are created.</p>
    </div>
  );
};

export default EmptyBracket;
