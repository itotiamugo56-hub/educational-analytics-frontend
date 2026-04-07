// src/lib/errorHandler.ts
import { useToast } from '../components/ui/overlays/ToastProvider';

export interface AppError {
  message: string;
  action?: () => void;
  severity: 'info' | 'warning' | 'error';
  status?: number;
}

export function handleApiError(error: any): AppError {
  // Network errors
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return {
      message: 'Network error. Please check your connection.',
      severity: 'error',
      action: () => window.location.reload(),
    };
  }

  // API error with status
  if (error.status) {
    switch (error.status) {
      case 401:
        return {
          message: 'Your session has expired. Please log in again.',
          severity: 'warning',
          action: () => {
            localStorage.removeItem('jwt_token');
            window.location.href = '/login';
          },
          status: 401,
        };
      
      case 403:
        return {
          message: 'You do not have permission to perform this action.',
          severity: 'error',
          status: 403,
        };
      
      case 404:
        return {
          message: 'The requested resource was not found.',
          severity: 'info',
          status: 404,
        };
      
      case 429:
        return {
          message: 'Too many requests. Please try again in a moment.',
          severity: 'warning',
          status: 429,
        };
      
      case 500:
      case 502:
      case 503:
        return {
          message: 'System error. Our team has been notified.',
          severity: 'error',
          action: () => console.error('System error:', error),
          status: error.status,
        };
      
      default:
        return {
          message: error.message || 'An unexpected error occurred.',
          severity: 'error',
          status: error.status,
        };
    }
  }

  // Unknown error
  return {
    message: 'An unexpected error occurred. Please try again.',
    severity: 'error',
  };
}

export function showErrorToast(error: unknown) {
  const appError = handleApiError(error);
  // Use a placeholder toast function - the actual toast should be called from a component
  // This function is intended to be used with a toast hook from React components
  console.error('[Error Toast]', appError.message, appError);
  return appError;
}