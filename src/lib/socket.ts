import { io, Socket } from 'socket.io-client';

const PRODUCTION_URL = 'https://turnir-backend.onrender.com';
const DEVELOPMENT_URL = 'http://localhost:5000';

const getSocketUrl = (): string => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return DEVELOPMENT_URL;
  return PRODUCTION_URL;
};

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(getSocketUrl(), {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
};
