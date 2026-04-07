import { useMutation, useQuery, useQueryClient, UseMutationOptions } from '@tanstack/react-query';
import { AlertsAPI } from '@/lib/api/alerts';
import { AlertThresholds, ThresholdUpdate } from '@/types/api/generated';
import { useToast } from '../components/ui/overlays/ToastProvider';

export function useAlertThresholds() {
  return useQuery({
    queryKey: ['alerts', 'thresholds'],
    queryFn: () => AlertsAPI.getAlertThresholds(),
    staleTime: 3_600_000, // 1 hour
  });
}

export function useUpdateAlertThresholds() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  return useMutation({
    mutationFn: (updates: ThresholdUpdate[]) => AlertsAPI.updateAlertThresholds(updates),
    onMutate: async (newThresholds: ThresholdUpdate[]) => {
      await queryClient.cancelQueries({ queryKey: ['alerts', 'thresholds'] });
      const previousThresholds = queryClient.getQueryData<AlertThresholds>(['alerts', 'thresholds']);
      
      queryClient.setQueryData(['alerts', 'thresholds'], newThresholds);
      
      return { previousThresholds };
    },
    onError: (_err: unknown, _variables: ThresholdUpdate[], context?: { previousThresholds?: AlertThresholds }) => {
      if (context?.previousThresholds) {
        queryClient.setQueryData(['alerts', 'thresholds'], context.previousThresholds);
      }
      showToast({ message: 'Failed to update thresholds', variant: 'error' });
      console.error('Failed to update thresholds');
    },
    onSuccess: () => {
      showToast({ message: 'Alert thresholds updated', variant: 'success' });
      console.log('Alert thresholds updated');
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

export function useResolveAlert() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  return useMutation({
    mutationFn: ({ alertId, resolutionNote }: { alertId: string; resolutionNote: string }) =>
      AlertsAPI.resolveAlert(alertId, resolutionNote),
    
    onSuccess: (_data: unknown, variables: { alertId: string; resolutionNote: string }) => {
      showToast({ message: 'Alert resolved', variant: 'success' });
      console.log('Alert resolved');
      // Invalidate all alert queries
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      // Also invalidate student analytics as risk metrics may change
      queryClient.invalidateQueries({ queryKey: ['student'] });
    },
    
    onError: () => {
      showToast({ message: 'Failed to resolve alert', variant: 'error' });
      console.error('Failed to resolve alert');
    },
  });
}