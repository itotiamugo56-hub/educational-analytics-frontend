import { useEffect, useRef, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/ui/overlays/ToastProvider';

type WebSocketMessage = {
  type: 'alert.created' | 'alert.resolved' | 'ingestion.completed';
  payload: any;
};

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const { showToast } = useToast();

  const connect = useCallback(() => {
    const token = localStorage.getItem('jwt_token');
    const wsBaseUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
    // Use gateway port for WebSocket (8000) since alerts might be proxied
    const wsUrl = `${wsBaseUrl}/ws?token=${token}`;
    
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    wsRef.current.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        
        switch (message.type) {
          case 'alert.created':
            // Show toast for high severity alerts
            if (message.payload.severity === 'high') {
              showToast({ 
                message: `New high-priority alert for ${message.payload.student_id}`, 
                variant: 'warning',
                duration: 10000,
              });
            }
            // Invalidate alert queries
            queryClient.invalidateQueries({ queryKey: ['alerts'] });
            break;
          
          case 'alert.resolved':
            showToast({ message: `Alert resolved for ${message.payload.student_id}`, variant: 'success' });
            queryClient.invalidateQueries({ queryKey: ['alerts'] });
            break;
          
          case 'ingestion.completed':
            showToast({ message: `Data ingestion completed for ${message.payload.records} records`, variant: 'info' });
            // Invalidate all queries as new data affects everything
            queryClient.invalidateQueries();
            break;
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      
      // Attempt to reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(connect, 3000);
    };
  }, [queryClient, showToast]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { isConnected };
}