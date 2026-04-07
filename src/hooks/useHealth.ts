// src/hooks/useHealth.ts
import { useQuery } from '@tanstack/react-query';

export function useAPIHealth() {
  return useQuery({
    queryKey: ['health', 'gateway'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${baseUrl}/v1/health`);
      if (!response.ok) {
        throw new Error(`API Gateway health check failed: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 3,
  });
}

export function useAnalyticsHealth() {
  return useQuery({
    queryKey: ['health', 'analytics'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_ANALYTICS_API_URL || 'http://localhost:8001';
      const response = await fetch(`${baseUrl}/v1/health`);
      if (!response.ok) {
        throw new Error(`Analytics service health check failed: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 3,
  });
}

export function useIngestionHealth() {
  return useQuery({
    queryKey: ['health', 'ingestion'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_INGESTION_API_URL || 'http://localhost:8002';
      const response = await fetch(`${baseUrl}/health`);
      if (!response.ok) {
        throw new Error(`Ingestion service health check failed: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 3,
  });
}

export function useProcessingHealth() {
  return useQuery({
    queryKey: ['health', 'processing'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_PROCESSING_API_URL || 'http://localhost:8003';
      const response = await fetch(`${baseUrl}/v1/health`);
      if (!response.ok) {
        throw new Error(`Processing service health check failed: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 3,
  });
}

export function useAlertHealth() {
  return useQuery({
    queryKey: ['health', 'alert'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_ALERT_API_URL || 'http://localhost:8004';
      const response = await fetch(`${baseUrl}/v1/health`);
      if (!response.ok) {
        throw new Error(`Alert service health check failed: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 3,
  });
}

export function useAllHealth() {
  const gateway = useAPIHealth();
  const analytics = useAnalyticsHealth();
  const ingestion = useIngestionHealth();
  const processing = useProcessingHealth();
  const alert = useAlertHealth();
  
  return {
    gateway,
    analytics,
    ingestion,
    processing,
    alert,
    isLoading: gateway.isLoading || analytics.isLoading || ingestion.isLoading || processing.isLoading || alert.isLoading,
    error: gateway.error || analytics.error || ingestion.error || processing.error || alert.error,
    allHealthy: gateway.isSuccess && analytics.isSuccess && ingestion.isSuccess && processing.isSuccess && alert.isSuccess,
  };
}