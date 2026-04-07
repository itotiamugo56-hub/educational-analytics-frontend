import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IngestionAPI } from '@/lib/api/ingestion';
import { IngestionRecord, IngestionResponse, SingleIngestionResponse } from '@/types/api/generated';
import { useToast } from '../components/ui/overlays/ToastProvider';

export function useIngestRecord() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  return useMutation({
    mutationFn: (record: IngestionRecord) => IngestionAPI.ingestRecord(record),
    onSuccess: (data: SingleIngestionResponse, variables: IngestionRecord) => {
      showToast({ message: 'Record ingested successfully', variant: 'success' });
      console.log('Record ingested successfully', data);
      // Invalidate affected queries
      queryClient.invalidateQueries({ queryKey: ['student', variables.student_id] });
      queryClient.invalidateQueries({ queryKey: ['class', variables.class_id] });
      queryClient.invalidateQueries({ queryKey: ['alerts', 'student', variables.student_id] });
    },
    onError: () => {
      showToast({ message: 'Failed to ingest record', variant: 'error' });
      console.error('Failed to ingest record');
    },
  });
}

export function useIngestBatch() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  return useMutation({
    mutationFn: (records: IngestionRecord[]) => IngestionAPI.ingestBatch(records),
    onSuccess: (data: IngestionResponse) => {
      showToast({ message: `Successfully ingested ${data.accepted} records`, variant: 'success' });
      console.log(`Successfully ingested ${data.accepted} records`, data);
      // Invalidate all queries - batch upload could affect many students
      queryClient.invalidateQueries();
    },
    onError: () => {
      showToast({ message: 'Failed to ingest batch', variant: 'error' });
      console.error('Failed to ingest batch');
    },
  });
}

export function useIngestionHealth() {
  const baseUrl = import.meta.env.VITE_INGESTION_API_URL || 'http://localhost:8002';
  return useQuery({
    queryKey: ['health', 'ingestion'],
    queryFn: async () => {
      const response = await fetch(`${baseUrl}/health`);
      if (!response.ok) {
        throw new Error('Ingestion service health check failed');
      }
      return response.json();
    },
    staleTime: 60_000, // 1 minute
    retry: 3,
  });
}