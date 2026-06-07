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
  year?: number; // aktivna sezona — filtrira ekipe
}

const MatchFormFields = ({ register, setValue, watch, year }: MatchFormFieldsProps) => {
  const selectedCategoryId = watch('category_id');
  const currentDuration = watch('duration');

  const { data: categories = [] } = useCategories();

  const { data: rounds = [] } = useQuery({
    queryKey: ['rounds'],
    queryFn: () => apiClient.get(api.admin.getRounds()),
  });

  const { data: teams = [] } = useQuery({
    queryKey: ['teams-for-match', selectedCategoryId, year],
    queryFn: () => {
      if (!selectedCategoryId) return [];
      const url = `${api.public.getTeams(selectedCategoryId)}${year ? `&year=${year}` : ''}`;
      return apiClient.get(url);
    },
    enabled: !!selectedCategoryId,
  });

  return (
    <div className="space-y-4">
      {/* Kategorija */}
      <div>
        <Label>Kategorija</Label>
        <Select onValueChange={(value) => {
          setValue('category_id', parseInt(value));
          setValue('team1_id', undefined as any);
          setValue('team2_id', undefined as any);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Odaberi kategoriju" />
          </SelectTrigger>
          <SelectContent>
            {(categories as any[]).map((cat: any) => (
              <SelectItem key={cat.category_id} value={cat.category_id.toString()}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Faza natjecanja */}
      <div>
        <Label>Faza natjecanja</Label>
        <Select onValueChange={(value) => setValue('round_id', parseInt(value))}>
          <SelectTrigger>
            <SelectValue placeholder="Odaberi fazu" />
          </SelectTrigger>
          <SelectContent>
            {(rounds as any[]).map((r: any) => (
              <SelectItem key={r.round_id} value={r.round_id.toString()}>
                {r.round_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Domaći tim */}
      <div>
        <Label>Domaći tim</Label>
        <Select
          onValueChange={(value) => setValue('team1_id', parseInt(value))}
          disabled={!selectedCategoryId}
        >
          <SelectTrigger>
            <SelectValue placeholder={
              !selectedCategoryId ? 'Prvo odaberi kategoriju' :
              teams.length === 0 ? 'Nema ekipa za ovu sezonu' : 'Odaberi domaći tim'
            } />
          </SelectTrigger>
          <SelectContent>
            {(teams as any[]).map((t: any) => (
              <SelectItem key={t.team_id} value={t.team_id.toString()}>
                {t.team_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Gostujući tim */}
      <div>
        <Label>Gostujući tim</Label>
        <Select
          onValueChange={(value) => setValue('team2_id', parseInt(value))}
          disabled={!selectedCategoryId}
        >
          <SelectTrigger>
            <SelectValue placeholder={
              !selectedCategoryId ? 'Prvo odaberi kategoriju' :
              teams.length === 0 ? 'Nema ekipa za ovu sezonu' : 'Odaberi gostujući tim'
            } />
          </SelectTrigger>
          <SelectContent>
            {(teams as any[]).map((t: any) => (
              <SelectItem key={t.team_id} value={t.team_id.toString()}>
                {t.team_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Datum i termin — opcionalni */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Datum <span className="text-gray-400 text-xs">(opcjonalno)</span></Label>
          <Input type="date" {...register('match_date')} />
        </div>
        <div>
          <Label>Termin <span className="text-gray-400 text-xs">(opcjonalno)</span></Label>
          <Input type="time" {...register('match_time')} />
        </div>
      </div>

      {/* Trajanje */}
      <div>
        <Label>Trajanje (min)</Label>
        <Input
          type="number"
          min="10"
          max="120"
          defaultValue="25"
          placeholder="25"
          {...register('duration', { valueAsNumber: true })}
        />
        {currentDuration && (
          <p className="text-xs text-gray-400 mt-1">
            Poluvrijeme: {Math.floor(currentDuration / 2)} min
          </p>
        )}
      </div>

      {/* Godina — skrivena, dolazi iz contexta */}
      <input type="hidden" {...register('year', { valueAsNumber: true })} />
    </div>
  );
};

export default MatchFormFields;
