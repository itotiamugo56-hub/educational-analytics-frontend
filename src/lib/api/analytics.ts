// src/lib/api/analytics.ts
import { getApiClient } from './client';
import {
  ApiResponse,
  StudentAnalytics,
  TrajectoryData,
  CorrelationsData,
  StudentAlert,
  BasicClassAnalytics,
  AdvancedClassAnalytics,
  ClassTrajectory,
  ClassCorrelations,
  EarlyWarningResponse,
  TeacherEffectiveness,
  TeacherComparison,
} from '@/types/api/generated';

export const AnalyticsAPI = {
  // Student endpoints
  getStudentAnalytics: async (
    studentId: string,
    options?: { minScore?: number; maxScore?: number; limit?: number }
  ) => {
    const params = new URLSearchParams();
    if (options?.minScore) params.append('min_score', String(options.minScore));
    if (options?.maxScore) params.append('max_score', String(options.maxScore));
    if (options?.limit) params.append('limit', String(options.limit));
    
    const query = params.toString() ? `?${params.toString()}` : '';
    const client = getApiClient();
    const response = await client.get<ApiResponse<StudentAnalytics>>(
      `/v1/analytics/student/${studentId}${query}`
    );
    return response.data;
  },

  getStudentTrajectory: async (studentId: string, subjectId?: string) => {
    const query = subjectId ? `?subject_id=${subjectId}` : '';
    const client = getApiClient();
    const response = await client.get<ApiResponse<TrajectoryData>>(
      `/v1/analytics/student/${studentId}/trajectory${query}`
    );
    return response.data;
  },

  getStudentCorrelations: async (studentId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<CorrelationsData>>(
      `/v1/analytics/student/${studentId}/correlations`
    );
    return response.data;
  },

  getStudentAlert: async (studentId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<StudentAlert>>(
      `/v1/analytics/student/${studentId}/alert`
    );
    return response.data;
  },

  // Class endpoints
  getClassAnalytics: async (classId: string, advanced: boolean = false) => {
    const query = advanced ? '?advanced=true' : '';
    const client = getApiClient();
    const response = await client.get<
      ApiResponse<BasicClassAnalytics | AdvancedClassAnalytics>
    >(`/v1/analytics/class/${classId}${query}`);
    return response.data;
  },

  getClassTrajectory: async (classId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<ClassTrajectory>>(
      `/v1/analytics/class/${classId}/trajectory`
    );
    return response.data;
  },

  getClassCorrelations: async (classId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<ClassCorrelations>>(
      `/v1/analytics/class/${classId}/correlations`
    );
    return response.data;
  },

  getEarlyWarning: async (classId: string, riskThreshold: number = 0.5) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<EarlyWarningResponse>>(
      `/v1/analytics/class/${classId}/early-warning?risk_threshold=${riskThreshold}`
    );
    return response.data;
  },

  // Teacher endpoints
  getTeacherEffectiveness: async (teacherId: string, subjectId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<TeacherEffectiveness>>(
      `/v1/analytics/teacher/${teacherId}/effectiveness?subject_id=${subjectId}`
    );
    return response.data;
  },

  getTeacherComparison: async (subjectId: string) => {
    const client = getApiClient();
    const response = await client.get<ApiResponse<TeacherComparison>>(
      `/v1/analytics/teachers/compare?subject_id=${subjectId}`
    );
    return response.data;
  },
};