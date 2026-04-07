// src/lib/api/ingestion.ts
import { getApiClient } from './client';
import {
  ApiResponse,
  IngestionRecord,
  IngestionResponse,
  SingleIngestionResponse,
} from '@/types/api/generated';

export const IngestionAPI = {
  ingestRecord: async (record: IngestionRecord) => {
    const client = getApiClient();
    const response = await client.post<ApiResponse<SingleIngestionResponse>>(
      '/v1/ingestion/record',
      record
    );
    return response.data;
  },

  ingestBatch: async (records: IngestionRecord[]) => {
    const client = getApiClient();
    const response = await client.post<ApiResponse<IngestionResponse>>(
      '/v1/ingestion/batch',
      { records }
    );
    return response.data;
  },
};