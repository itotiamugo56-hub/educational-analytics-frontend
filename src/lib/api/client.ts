// src/lib/api/client.ts
import { ApiResponse } from '@/types/api/generated';

class APIClient {
  private baseURL: string;
  private getToken: () => string | null;
  private getTenantId: () => string | null;

  constructor(config: {
    baseURL: string;
    getToken: () => string | null;
    getTenantId: () => string | null;
  }) {
    this.baseURL = config.baseURL;
    this.getToken = config.getToken;
    this.getTenantId = config.getTenantId;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const token = this.getToken();
    const tenantId = this.getTenantId();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Merge existing headers from options
    if (options?.headers) {
      const existingHeaders = options.headers as Record<string, string>;
      Object.assign(headers, existingHeaders);
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (tenantId) {
      headers['X-Tenant-ID'] = tenantId;
    }

    const url = `${this.baseURL}${endpoint}`;
    console.log(`API Request: ${options?.method || 'GET'} ${url}`);
    console.log('Headers:', headers);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        mode: 'cors',
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text.substring(0, 200));
        console.error('Response status:', response.status);
        console.error('Response URL:', url);
        throw {
          status: response.status,
          statusText: response.statusText,
          message: `API returned ${contentType || 'unknown content type'}. Expected JSON. Make sure your VITE_API_URL is set to the backend port (8000), not the frontend dev server (5173). Current baseURL: ${this.baseURL}`,
          url: url,
        };
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw {
          status: response.status,
          statusText: response.statusText,
          ...error,
        };
      }

      const data = await response.json();
      return data as T;
    } catch (error: any) {
      // Enhance error with helpful message
      if (error.message && error.message.includes('Failed to fetch')) {
        error.message = `Failed to connect to ${url}. Make sure the backend service is running and VITE_API_URL is correct (should be http://localhost:8000, not 5173). Current baseURL: ${this.baseURL}`;
      }
      throw error;
    }
  }

  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

// Singleton instance
let apiClientInstance: APIClient | null = null;

export const getApiClient = () => {
  if (!apiClientInstance) {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    console.log('API Client initialized with baseURL:', baseURL);
    apiClientInstance = new APIClient({
      baseURL: baseURL,
      getToken: () => localStorage.getItem('jwt_token'),
      getTenantId: () => localStorage.getItem('tenant_id'),
    });
  }
  return apiClientInstance;
};