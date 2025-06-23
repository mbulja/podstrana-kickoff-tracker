import { useEffect } from 'react';
import { apiClient, api } from '../lib/api';

export const useKeepAlive = () => {
  useEffect(() => {
    // Ping server every 10 minutes to keep it alive
    const pingInterval = setInterval(async () => {
      try {
        await apiClient.get(api.public.getCategories());
        console.log('🏓 Keep-alive ping successful');
      } catch (error) {
        console.log('🏓 Keep-alive ping failed:', error);
      }
    }, 10 * 60 * 1000); // 10 minutes

    // Initial ping
    setTimeout(async () => {
      try {
        await apiClient.get(api.public.getCategories());
        console.log('🏓 Initial keep-alive ping');
      } catch (error) {
        console.log('🏓 Initial ping failed:', error);
      }
    }, 5000); // 5 seconds after load

    return () => clearInterval(pingInterval);
  }, []);
};
