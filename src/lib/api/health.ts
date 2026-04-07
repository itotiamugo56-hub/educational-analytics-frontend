// src/lib/api/health.ts
import { getApiClient } from './client';
import { ApiResponse, HealthResponse, ReadinessResponse } from '@/types/api/generated';

export const HealthAPI = {
  checkHealth: async (): Promise<HealthResponse> => {
    try {
      const client = getApiClient();
      const response = await client.get<ApiResponse<HealthResponse>>('/v1/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },

  checkReadiness: async (): Promise<ReadinessResponse> => {
    try {
      const client = getApiClient();
      const response = await client.get<ApiResponse<ReadinessResponse>>('/v1/health/ready');
      return response.data;
    } catch (error) {
      console.error('Readiness check failed:', error);
      throw error;
    }
  },
};