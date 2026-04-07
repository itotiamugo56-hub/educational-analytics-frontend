import { useState, useEffect, useCallback } from 'react';
import { getApiClient } from '../../../lib/api/client';
import { useToast } from '../../../components/ui/overlays/ToastProvider';

interface ServiceStatus {
  status: 'healthy' | 'degraded' | 'down';
  latency: number;
}

interface SystemStatus {
  services: {
    gateway: ServiceStatus;
    analytics: ServiceStatus;
    ingestion: ServiceStatus;
    processing: ServiceStatus;
    alert: ServiceStatus;
  };
  lastProcessing: {
    timestamp: string;
    recordsProcessed: number;
  };
  queueSize: number;
  uptime: number;
}

const DEFAULT_STATUS: SystemStatus = {
  services: {
    gateway: { status: 'healthy', latency: 45 },
    analytics: { status: 'healthy', latency: 32 },
    ingestion: { status: 'healthy', latency: 28 },
    processing: { status: 'healthy', latency: 56 },
    alert: { status: 'healthy', latency: 41 },
  },
  lastProcessing: {
    timestamp: new Date().toISOString(),
    recordsProcessed: 0,
  },
  queueSize: 0,
  uptime: 3600,
};

export const useSystemStatus = () => {
  const [status, setStatus] = useState<SystemStatus>(DEFAULT_STATUS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { showToast } = useToast();

  const checkServiceHealth = async (service: string, port: number): Promise<ServiceStatus> => {
    try {
      const startTime = performance.now();
      const client = getApiClient();
      
      let endpoint = '';
      switch (service) {
        case 'gateway':
          endpoint = `/v1/health`;
          break;
        case 'analytics':
          endpoint = `/v1/health`;
          break;
        case 'ingestion':
          endpoint = `/health`;
          break;
        case 'processing':
          endpoint = `/v1/health`;
          break;
        case 'alert':
          endpoint = `/v1/health`;
          break;
        default:
          endpoint = `/v1/health`;
      }
      
      await client.get(endpoint);
      const latency = Math.round(performance.now() - startTime);
      
      return {
        status: latency > 200 ? 'degraded' : 'healthy',
        latency,
      };
    } catch (err) {
      return {
        status: 'down',
        latency: 0,
      };
    }
  };

  const fetchStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const client = getApiClient();
      
      // Check all services in parallel
      const [gateway, analytics, ingestion, processing, alert] = await Promise.all([
        checkServiceHealth('gateway', 8000),
        checkServiceHealth('analytics', 8001),
        checkServiceHealth('ingestion', 8002),
        checkServiceHealth('processing', 8003),
        checkServiceHealth('alert', 8004),
      ]);
      
      // Get processing status
      let lastProcessing = { timestamp: new Date().toISOString(), recordsProcessed: 0 };
      let queueSize = 0;
      let uptime = 3600;
      
      try {
        const processingResponse = await client.get('/v1/processing/status') as any;
        lastProcessing = {
          timestamp: processingResponse?.data?.last_run || new Date().toISOString(),
          recordsProcessed: processingResponse?.data?.records_processed || 0,
        };
        queueSize = processingResponse?.data?.queue_size || 0;
        uptime = processingResponse?.data?.uptime || 3600;
      } catch (err) {
        console.warn('Failed to fetch processing status', err);
      }
      
      setStatus({
        services: { gateway, analytics, ingestion, processing, alert },
        lastProcessing,
        queueSize,
        uptime,
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch system status'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshStatus = useCallback(async () => {
    await fetchStatus();
    showToast({ message: 'System status refreshed', variant: 'info' });
  }, [fetchStatus, showToast]);

  // Initial load
  useEffect(() => {
    fetchStatus();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  return {
    status,
    refreshStatus,
    isLoading,
    error,
  };
};