import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

export interface WorkOrderSocketEvent {
  type: 'CREATED' | 'UPDATED' | 'DELETED';
  workOrderId: string;
  orderNumber: string;
  assignedToId?: string | null;
  previousAssignedToId?: string | null;
  actorId: string;
  actorName: string;
}

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
});

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token || !user) {
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const client = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    client.on('connect', () => setIsConnected(true));
    client.on('disconnect', () => setIsConnected(false));

    setSocket(client);

    return () => {
      client.disconnect();
      setIsConnected(false);
    };
  }, [token, user]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextValue => useContext(SocketContext);
