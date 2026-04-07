import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getApiClient } from '../../../lib/api/client';
import { useToast } from '../../../components/ui/overlays/ToastProvider';

interface AlertThresholds {
  riskProbability: {
    low: number;
    medium: number;
    high: number;
    enabled: boolean;
  };
  zScore: {
    low: number;
    medium: number;
    high: number;
    enabled: boolean;
  };
  percentile: {
    low: number;
    medium: number;
    high: number;
    enabled: boolean;
  };
  trend: {
    low: number;
    medium: number;
    high: number;
    enabled: boolean;
  };
}

const DEFAULT_THRESHOLDS: AlertThresholds = {
  riskProbability: { low: 0.3, medium: 0.6, high: 0.8, enabled: true },
  zScore: { low: -1, medium: -1.5, high: -2, enabled: true },
  percentile: { low: 30, medium: 20, high: 10, enabled: true },
  trend: { low: -5, medium: -10, high: -15, enabled: true },
};

export const useAlertThresholds = () => {
  const [thresholds, setThresholds] = useState<AlertThresholds>(DEFAULT_THRESHOLDS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  // Fetch thresholds from API
  const fetchThresholds = async () => {
    try {
      const client = getApiClient();
      const response = await client.get('/v1/alerts/thresholds') as any;
      return response.data;
    } catch (err) {
      console.warn('Failed to fetch thresholds from API, using defaults', err);
      return DEFAULT_THRESHOLDS;
    }
  };

  // Update thresholds mutation
  const updateMutation = useMutation({
    mutationFn: async (newThresholds: AlertThresholds) => {
      const client = getApiClient();
      const updates = Object.entries(newThresholds).map(([metric, config]) => ({
        metric,
        low_threshold: config.low,
        medium_threshold: config.medium,
        high_threshold: config.high,
        enabled: config.enabled,
      }));
      
      const response = await client.post('/v1/alerts/thresholds/update', updates) as any;
      return response.data;
    },
    onSuccess: () => {
      showToast({ message: 'Alert thresholds saved successfully!', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['alert-thresholds'] });
    },
    onError: (err: any) => {
      showToast({ 
        message: err?.message || 'Failed to save alert thresholds', 
        variant: 'error' 
      });
    },
  });

  // Initial load
  useEffect(() => {
    const loadThresholds = async () => {
      setIsLoading(true);
      try {
        const data = await fetchThresholds() as any;
        // Map API response to our structure
        const mappedThresholds: AlertThresholds = {
          riskProbability: {
            low: data?.risk_probability?.low_threshold ?? DEFAULT_THRESHOLDS.riskProbability.low,
            medium: data?.risk_probability?.medium_threshold ?? DEFAULT_THRESHOLDS.riskProbability.medium,
            high: data?.risk_probability?.high_threshold ?? DEFAULT_THRESHOLDS.riskProbability.high,
            enabled: data?.risk_probability?.enabled ?? DEFAULT_THRESHOLDS.riskProbability.enabled,
          },
          zScore: {
            low: data?.z_score_risk?.low_threshold ?? DEFAULT_THRESHOLDS.zScore.low,
            medium: data?.z_score_risk?.medium_threshold ?? DEFAULT_THRESHOLDS.zScore.medium,
            high: data?.z_score_risk?.high_threshold ?? DEFAULT_THRESHOLDS.zScore.high,
            enabled: data?.z_score_risk?.enabled ?? DEFAULT_THRESHOLDS.zScore.enabled,
          },
          percentile: {
            low: data?.percentile?.low_threshold ?? DEFAULT_THRESHOLDS.percentile.low,
            medium: data?.percentile?.medium_threshold ?? DEFAULT_THRESHOLDS.percentile.medium,
            high: data?.percentile?.high_threshold ?? DEFAULT_THRESHOLDS.percentile.high,
            enabled: data?.percentile?.enabled ?? DEFAULT_THRESHOLDS.percentile.enabled,
          },
          trend: {
            low: data?.trend_slope?.low_threshold ?? DEFAULT_THRESHOLDS.trend.low,
            medium: data?.trend_slope?.medium_threshold ?? DEFAULT_THRESHOLDS.trend.medium,
            high: data?.trend_slope?.high_threshold ?? DEFAULT_THRESHOLDS.trend.high,
            enabled: data?.trend_slope?.enabled ?? DEFAULT_THRESHOLDS.trend.enabled,
          },
        };
        setThresholds(mappedThresholds);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load thresholds'));
        // Use defaults on error
        setThresholds(DEFAULT_THRESHOLDS);
      } finally {
        setIsLoading(false);
      }
    };

    loadThresholds();
  }, []);

  const updateThresholds = async (newThresholds: AlertThresholds) => {
    setThresholds(newThresholds);
    await updateMutation.mutateAsync(newThresholds);
  };

  return {
    thresholds,
    updateThresholds,
    isLoading,
    error,
  };
};