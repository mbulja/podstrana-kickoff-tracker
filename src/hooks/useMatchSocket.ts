import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';

export const useMatchSocket = (matchId: number | string | null | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!matchId) return;

    const socket = getSocket();

    const joinRoom = () => {
      console.log(`🔌 Joining room match:${matchId}`);
      socket.emit('join:match', { matchId });
    };
    joinRoom();

    const handleUpdate = (data: any) => {
      console.log('⚽ match:update received:', data);
      queryClient.invalidateQueries({ queryKey: ['matchFullDetails', Number(matchId)] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details', String(matchId)] });
      queryClient.invalidateQueries({ queryKey: ['public-match-goals', String(matchId)] });
      queryClient.invalidateQueries({ queryKey: ['public-match-cards', String(matchId)] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    };

    socket.on('connect', joinRoom);
    socket.on('match:update', handleUpdate);

    return () => {
      socket.emit('leave:match', { matchId });
      socket.off('connect', joinRoom);
      socket.off('match:update', handleUpdate);
    };
  }, [matchId, queryClient]);
};
