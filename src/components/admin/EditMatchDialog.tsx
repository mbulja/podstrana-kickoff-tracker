import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';

interface Match {
  match_id: number;
  match_date?: string;
  match_time?: string;
  round_id?: number;
  round_name?: string;
  year?: number;
  duration?: number;
  referee?: string;
  referee_2?: string;
  teams?: string[];
  team_ids?: number[];
  leader_names?: (string | null)[];
  leader_included?: boolean[];
  status?: string;
}

interface EditMatchDialogProps {
  match: Match | null;
  open: boolean;
  onClose: () => void;
}

const EditMatchDialog: React.FC<EditMatchDialogProps> = ({ match, open, onClose }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  // teamId -> is the team's voditelj present for this specific match
  const [leaderIncluded, setLeaderIncluded] = useState<Record<number, boolean>>({});

  const { register, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      match_date: '',
      match_time: '',
      round_id: '',
      duration: '',
      referee: '',
      referee_2: '',
    },
  });

  const { data: rounds = [] } = useQuery({
    queryKey: ['rounds'],
    queryFn: () => apiClient.get(api.admin.getRounds()),
    enabled: open,
  });

  useEffect(() => {
    if (match) {
      reset({
        match_date: match.match_date ? match.match_date.split('T')[0] : '',
        match_time: match.match_time ? match.match_time.slice(0, 5) : '',
        round_id: match.round_id?.toString() ?? '',
        duration: match.duration?.toString() ?? '',
        referee: match.referee ?? '',
        referee_2: match.referee_2 ?? '',
      });
      const initialLeaderIncluded: Record<number, boolean> = {};
      match.team_ids?.forEach((teamId, i) => {
        initialLeaderIncluded[teamId] = match.leader_included?.[i] ?? true;
      });
      setLeaderIncluded(initialLeaderIncluded);
    }
  }, [match, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => apiClient.put(api.admin.updateMatch(match!.match_id), data),
    onSuccess: () => {
      toast({ title: 'Utakmica ažurirana' });
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      onClose();
    },
    onError: () => toast({ title: 'Greška', description: 'Nije moguće ažurirati utakmicu.', variant: 'destructive' }),
  });

  const onSubmit = (data: any) => {
    const leaders = (match?.team_ids ?? [])
      .filter((_, i) => !!match?.leader_names?.[i])
      .map(teamId => ({ team_id: teamId, included: leaderIncluded[teamId] ?? true }));

    updateMutation.mutate({
      match_date: data.match_date || null,
      match_time: data.match_time || null,
      round_id: data.round_id ? parseInt(data.round_id) : null,
      duration: data.duration ? parseInt(data.duration) : null,
      referee: data.referee || null,
      referee_2: data.referee_2 || null,
      leaders,
    });
  };

  if (!match) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Uredi utakmicu</DialogTitle>
          <p className="text-sm text-gray-500">{match.teams?.join(' vs ') ?? `Utakmica #${match.match_id}`}</p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Datum</Label>
              <Input type="date" {...register('match_date')} />
            </div>
            <div>
              <Label>Termin</Label>
              <Input type="time" {...register('match_time')} />
            </div>
          </div>

          <div>
            <Label>Faza natjecanja</Label>
            <Select
              onValueChange={v => setValue('round_id', v)}
              defaultValue={match.round_id?.toString()}
            >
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

          <div>
            <Label>Trajanje (min)</Label>
            <Input type="number" {...register('duration')} placeholder="npr. 25" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Sudac 1</Label>
              <Input {...register('referee')} placeholder="npr. Ivan Horvat" />
            </div>
            <div>
              <Label>Sudac 2</Label>
              <Input {...register('referee_2')} placeholder="npr. Pero Perić" />
            </div>
          </div>

          {(match.team_ids ?? []).some((_, i) => !!match.leader_names?.[i]) && (
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <Label className="text-xs text-gray-500">Voditelj prisutan na utakmici</Label>
              {match.team_ids!.map((teamId, i) => {
                const leaderName = match.leader_names?.[i];
                if (!leaderName) return null;
                return (
                  <div key={teamId} className="flex items-center gap-2">
                    <Checkbox
                      id={`leader-${teamId}`}
                      checked={leaderIncluded[teamId] ?? true}
                      onCheckedChange={(checked) => setLeaderIncluded(prev => ({ ...prev, [teamId]: !!checked }))}
                    />
                    <Label htmlFor={`leader-${teamId}`} className="text-sm font-normal cursor-pointer">
                      {match.teams?.[i] ?? 'Ekipa'} — {leaderName}
                    </Label>
                  </div>
                );
              })}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Odustani</Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Spremanje...' : 'Spremi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditMatchDialog;
