
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock, Plus, Minus } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface CurrentMinuteControlProps {
  matchId: number;
  currentMinute: number;
  duration: number;
}

const CurrentMinuteControl: React.FC<CurrentMinuteControlProps> = ({ 
  matchId, 
  currentMinute, 
  duration 
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inputMinute, setInputMinute] = useState(currentMinute.toString());

  const updateMinuteMutation = useMutation({
    mutationFn: async (minute: number) => {
      console.log('=== UPDATE MINUTE DEBUG ===');
      console.log('Match ID:', matchId);
      console.log('New minute:', minute);
      console.log('API URL:', api.admin.updateMatchCurrentMinute(matchId.toString()));
      console.log('Request data:', { current_minute: minute });
      
      try {
        const result = await apiClient.put(api.admin.updateMatchCurrentMinute(matchId.toString()), { current_minute: minute });
        console.log('API response:', result);
        return result;
      } catch (error) {
        console.error('API error details:', error);
        console.error('Error message:', error.message);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('Update minute success:', data);
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({
        title: "Success",
        description: "Current minute updated"
      });
    },
    onError: (error) => {
      console.error('Update minute mutation error:', error);
      toast({
        title: "Error",
        description: `Failed to update current minute: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  const handleMinuteChange = (newMinute: number) => {
    // Use the actual match duration instead of hardcoded 40
    const clampedMinute = Math.max(0, Math.min(duration + 10, newMinute)); // Allow up to 10 extra minutes
    console.log('Attempting to update minute from', currentMinute, 'to', clampedMinute);
    updateMinuteMutation.mutate(clampedMinute);
  };

  const handleInputSubmit = () => {
    const minute = parseInt(inputMinute);
    if (!isNaN(minute)) {
      handleMinuteChange(minute);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Current Minute
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600">
            {currentMinute}'
          </div>
          <div className="text-sm text-gray-600">
            / {duration} minutes
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleMinuteChange(currentMinute - 1)}
            disabled={updateMinuteMutation.isPending || currentMinute <= 0}
          >
            <Minus className="w-4 h-4" />
          </Button>
          
          <div className="flex-1 flex gap-2">
            <Input
              type="number"
              min="0"
              max={duration + 10}
              value={inputMinute}
              onChange={(e) => setInputMinute(e.target.value)}
              className="text-center"
            />
            <Button
              size="sm"
              onClick={handleInputSubmit}
              disabled={updateMinuteMutation.isPending}
            >
              Set
            </Button>
          </div>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleMinuteChange(currentMinute + 1)}
            disabled={updateMinuteMutation.isPending}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center">
          Use +/- buttons or enter minute directly
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrentMinuteControl;
