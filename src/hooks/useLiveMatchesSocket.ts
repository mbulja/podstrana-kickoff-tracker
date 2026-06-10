import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';

export const useLiveMatchesSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join:live-matches');

    const handleUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    };

    socket.on('connect', () => socket.emit('join:live-matches'));
    socket.on('matches:update', handleUpdate);

    return () => {
      socket.off('matches:update', handleUpdate);
    };
  }, [queryClient]);
};
