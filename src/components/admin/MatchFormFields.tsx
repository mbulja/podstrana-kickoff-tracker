import React from 'react';
import { UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiClient, api } from '@/lib/api';
import { MatchFormData } from '@/types/match';
import { useCategories } from '@/hooks/useCategories';

interface MatchFormFieldsProps {
  register: UseFormRegister<MatchFormData>;
  setValue: UseFormSetValue<MatchFormData>;
  watch: UseFormWatch<MatchFormData>;
}

const MatchFormFields = ({ register, setValue, watch }: MatchFormFieldsProps) => {
  const selectedCategoryId = watch('category_id');
  const currentDuration = watch('duration');

  const { data: categories = [] } = useCategories();

  const { data: teams = [], isError: teamsError, error: teamsErrorDetails } = useQuery({
    queryKey: ['teams', selectedCategoryId],
    queryFn: async () => {
      if (!selectedCategoryId) return [];
      try {
        console.log('🔍 Fetching teams for category:', selectedCategoryId);
        console.log('🔍 Using API endpoint:', api.public.getTeams(selectedCategoryId));
        
        const response = await apiClient.get(api.public.getTeams(selectedCategoryId));
        console.log('✅ Teams response:', response);
        return response;
      } catch (error) {
        console.error('❌ Error fetching teams:', error);
        throw error;
      }
    },
    enabled: !!selectedCategoryId
  });

  console.log('🎯 Teams debug info:');
  console.log('🎯 Selected category ID:', selectedCategoryId);
  console.log('🎯 Teams data:', teams);
  console.log('🎯 Teams error:', teamsError);
  console.log('🎯 Teams error details:', teamsErrorDetails);
  console.log('🎯 Teams length:', teams?.length || 0);

  // Calculate half-time dynamically based on duration
  const calculateHalfTime = (duration: number) => {
    if (!duration || isNaN(duration)) return 15; // Default fallback
    return Math.floor(duration / 2);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="category_id">Category</Label>
        <Select onValueChange={(value) => {
          console.log('🔄 Category changed to:', value);
          setValue('category_id', parseInt(value));
          // Clear team selections when category changes
          setValue('team1_id', undefined);
          setValue('team2_id', undefined);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category: any) => (
              <SelectItem key={category.category_id} value={category.category_id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="team1_id" className="flex items-center gap-2">
          🏠 Domaći tim
        </Label>
        <Select 
          onValueChange={(value) => setValue('team1_id', parseInt(value))}
          disabled={!selectedCategoryId}
        >
          <SelectTrigger className="border-green-200 focus:border-green-400">
            <SelectValue placeholder={
              !selectedCategoryId 
                ? "Prvo odaberite kategoriju" 
                : teamsError
                  ? "Greška pri učitavanju timova"
                : teams.length === 0 
                  ? "Nema dostupnih timova" 
                  : "Odaberite domaći tim"
            } />
          </SelectTrigger>
          <SelectContent>
            {teams.map((team: any) => (
              <SelectItem key={team.team_id} value={team.team_id.toString()}>
                {team.team_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {teamsError && (
          <p className="text-sm text-red-500 mt-1">
            Greška pri učitavanju timova: {teamsErrorDetails?.message || 'Nepoznata greška'}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="team2_id" className="flex items-center gap-2">
          ✈️ Gostujući tim
        </Label>
        <Select 
          onValueChange={(value) => setValue('team2_id', parseInt(value))}
          disabled={!selectedCategoryId}
        >
          <SelectTrigger className="border-blue-200 focus:border-blue-400">
            <SelectValue placeholder={
              !selectedCategoryId 
                ? "Prvo odaberite kategoriju" 
                : teamsError
                  ? "Greška pri učitavanju timova"
                : teams.length === 0 
                  ? "Nema dostupnih timova" 
                  : "Odaberite gostujući tim"
            } />
          </SelectTrigger>
          <SelectContent>
            {teams.map((team: any) => (
              <SelectItem key={team.team_id} value={team.team_id.toString()}>
                {team.team_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="match_date">Date</Label>
        <Input
          id="match_date"
          type="date"
          {...register('match_date', { required: true })}
        />
      </div>

      <div>
        <Label htmlFor="match_time">Time</Label>
        <Input
          id="match_time"
          type="time"
          {...register('match_time', { required: true })}
        />
      </div>

      <div>
        <Label htmlFor="duration">Match Duration (minutes)</Label>
        <Input
          id="duration"
          type="number"
          min="20"
          max="120"
          defaultValue="30"
          placeholder="30"
          {...register('duration', { 
            required: "Duration is required",
            valueAsNumber: true,
            min: {
              value: 20,
              message: "Duration must be at least 20 minutes"
            },
            max: {
              value: 120,
              message: "Duration cannot exceed 120 minutes"
            }
          })}
        />
        <p className="text-sm text-gray-500 mt-1">
          Half-time will be at {calculateHalfTime(currentDuration)} minutes
        </p>
      </div>

      <div>
        <Label htmlFor="round_id">Round ID</Label>
        <Input
          id="round_id"
          type="number"
          placeholder="e.g., 1"
          {...register('round_id', { required: true, valueAsNumber: true })}
        />
      </div>

      <div>
        <Label htmlFor="year">Year</Label>
        <Input
          id="year"
          type="number"
          {...register('year', { required: true, valueAsNumber: true })}
        />
      </div>
    </div>
  );
};

export default MatchFormFields;
