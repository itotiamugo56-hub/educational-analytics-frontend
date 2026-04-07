// src/hooks/useStudent.ts

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnalyticsAPI } from '@/lib/api/analytics';
import { AlertsAPI } from '@/lib/api/alerts';
import { toSubjectCards, toTimelineEvents } from '@/utils/transforms';
import { StudentAnalytics, StudentAlertsResponse, Alert } from '@/types/api/generated';

export function useStudentAnalytics(
  studentId: string,
  options?: { minScore?: number; maxScore?: number; limit?: number }
) {
  return useQuery({
    queryKey: ['student', studentId, 'analytics', options],
    queryFn: () => AnalyticsAPI.getStudentAnalytics(studentId, options),
    enabled: !!studentId,
    staleTime: 30_000,
    select: (data: StudentAnalytics) => ({
      ...data,
      subjectCards: toSubjectCards(data.subjects),
    }),
  });
}

export function useStudentTrajectory(studentId: string, subjectId?: string) {
  return useQuery({
    queryKey: ['student', studentId, 'trajectory', subjectId || 'overall'],
    queryFn: () => AnalyticsAPI.getStudentTrajectory(studentId, subjectId),
    enabled: !!studentId,
    staleTime: 30_000,
  });
}

export function useStudentCorrelations(studentId: string) {
  return useQuery({
    queryKey: ['student', studentId, 'correlations'],
    queryFn: () => AnalyticsAPI.getStudentCorrelations(studentId),
    enabled: !!studentId,
    staleTime: 300_000,
  });
}

export function useStudentAlerts(
  studentId: string,
  options?: { severity?: string; resolved?: boolean }
) {
  return useQuery({
    queryKey: ['alerts', 'student', studentId, options?.resolved, options?.severity],
    queryFn: async () => {
      // Fetch ALL alerts (both resolved and unresolved) by NOT passing resolved filter
      // Only pass severity filter if provided
      const fetchOptions: { severity?: string } = {};
      if (options?.severity) {
        fetchOptions.severity = options.severity;
      }
      // IMPORTANT: Do NOT pass resolved: false - we want all alerts
      const response = await AlertsAPI.getStudentAlerts(studentId, fetchOptions);
      console.log('[useStudentAlerts] Fetched alerts:', {
        total: response.alerts?.length,
        resolved: response.alerts?.filter((a: Alert) => a.resolved).length,
        unresolved: response.alerts?.filter((a: Alert) => !a.resolved).length
      });
      return response;
    },
    enabled: !!studentId,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    select: (data: StudentAlertsResponse) => ({
      ...data,
      timeline: toTimelineEvents(data.alerts),
    }),
  });
}

export function useStudentAlertSummary(studentId: string) {
  return useQuery({
    queryKey: ['student', studentId, 'alert-summary'],
    queryFn: () => AlertsAPI.getStudentAlerts(studentId, { resolved: false }),
    enabled: !!studentId,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    select: (data: StudentAlertsResponse) => ({
      student_id: data.student_id,
      total_alerts: data.alerts.length,
      high_severity: data.alerts.filter((a: Alert) => a.severity === 'high').length,
      medium_severity: data.alerts.filter((a: Alert) => a.severity === 'medium').length,
      low_severity: data.alerts.filter((a: Alert) => a.severity === 'low').length,
    }),
  });
}

export function useAllStudentData(studentId: string) {
  const analytics = useStudentAnalytics(studentId);
  const alerts = useStudentAlerts(studentId);
  const trajectory = useStudentTrajectory(studentId);
  
  return {
    analytics,
    alerts,
    trajectory,
    isLoading: analytics.isLoading || alerts.isLoading || trajectory.isLoading,
    error: analytics.error || alerts.error || trajectory.error,
  };
}