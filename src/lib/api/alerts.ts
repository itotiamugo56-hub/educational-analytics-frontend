// src/lib/api/alerts.ts
import { getApiClient } from './client';
import {
  ApiResponse,
  StudentAlertsResponse,
  ClassAlertsSummary,
  AlertThresholds,
  ThresholdUpdate,
} from '@/types/api/generated';

// Create a separate client for alert service on port 8004
const getAlertApiClient = () => {
  const baseURL = import.meta.env.VITE_ALERT_API_URL || 'http://localhost:8004';
  return {
    get: async <T>(endpoint: string) => {
      const token = localStorage.getItem('jwt_token');
      const tenantId = localStorage.getItem('tenant_id');
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      if (tenantId) {
        headers['X-Tenant-ID'] = tenantId;
      }
      
      const response = await fetch(`${baseURL}${endpoint}`, {
        method: 'GET',
        headers,
      });
      
      const data = await response.json();
      return data;
    },
    post: async <T>(endpoint: string, body?: any) => {
      const token = localStorage.getItem('jwt_token');
      const tenantId = localStorage.getItem('tenant_id');
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      if (tenantId) {
        headers['X-Tenant-ID'] = tenantId;
      }
      
      const response = await fetch(`${baseURL}${endpoint}`, {
        method: 'POST',
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      
      const data = await response.json();
      return data;
    },
  };
};

export const AlertsAPI = {
  getStudentAlerts: async (
    studentId: string,
    options?: { severity?: string; resolved?: boolean }
  ) => {
    const params = new URLSearchParams();
    if (options?.severity) params.append('severity', options.severity);
    if (options?.resolved !== undefined) params.append('resolved', String(options.resolved));
    
    const query = params.toString() ? `?${params.toString()}` : '';
    const client = getAlertApiClient();
    const response = await client.get<ApiResponse<StudentAlertsResponse>>(
      `/v1/alerts/student/${studentId}${query}`
    );
    return response.data;
  },

  // New method to get all alerts (both resolved and unresolved)
  getAllStudentAlerts: async (studentId: string) => {
    const client = getAlertApiClient();
    const response = await client.get<ApiResponse<StudentAlertsResponse>>(
      `/v1/alerts/student/${studentId}`
    );
    return response.data;
  },

  // New method to get only unresolved alerts
  getUnresolvedStudentAlerts: async (studentId: string) => {
    const client = getAlertApiClient();
    const response = await client.get<ApiResponse<StudentAlertsResponse>>(
      `/v1/alerts/student/${studentId}?resolved=false`
    );
    return response.data;
  },

  getClassAlerts: async (classId: string) => {
    const client = getAlertApiClient();
    const response = await client.get<ApiResponse<ClassAlertsSummary>>(
      `/v1/alerts/class/${classId}`
    );
    return response.data;
  },

  getAlertThresholds: async () => {
    const client = getAlertApiClient();
    const response = await client.get<ApiResponse<AlertThresholds>>(
      '/v1/alerts/thresholds'
    );
    return response.data;
  },

  updateAlertThresholds: async (updates: ThresholdUpdate[]) => {
    const client = getAlertApiClient();
    const response = await client.post<ApiResponse<{ updated: number }>>(
      '/v1/alerts/thresholds/update',
      updates
    );
    return response.data;
  },

  resolveAlert: async (alertId: string, resolutionNote: string) => {
    // Validate alertId before making the API call
    if (!alertId || alertId === 'undefined' || alertId === 'null' || alertId.trim() === '') {
      throw new Error('Invalid alert ID: Cannot resolve alert without a valid ID');
    }
    
    // Basic UUID format validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(alertId)) {
      throw new Error(`Invalid alert ID format: "${alertId}" is not a valid UUID`);
    }
    
    const client = getAlertApiClient();
    const response = await client.post<ApiResponse<{ alert_id: string; resolved: boolean }>>(
      `/v1/alerts/${alertId}/resolve`,
      { resolution_note: resolutionNote }
    );
    return response.data;
  },
};