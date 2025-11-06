import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io({
      path: '/api/socket',
      autoConnect: false,
    });
  }
  return socket;
};

export const connectSocket = (token: string) => {
  const socket = getSocket();
  socket.auth = { token };
  socket.connect();
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
};
