import { useQuery } from '@tanstack/react-query';
import { AnalyticsAPI } from '@/lib/api/analytics';
import { AlertsAPI } from '@/lib/api/alerts';
import { toRiskMatrix, calculateSeverityBreakdown } from '@/utils/transforms';
import { EarlyWarningResponse, ClassAlertsSummary } from '@/types/api/generated';

export function useClassAnalytics(classId: string, advanced: boolean = false) {
  return useQuery({
    queryKey: ['class', classId, 'analytics', advanced],
    queryFn: () => AnalyticsAPI.getClassAnalytics(classId, advanced),
    enabled: !!classId,
    staleTime: 30_000,
  });
}

export function useClassTrajectory(classId: string) {
  return useQuery({
    queryKey: ['class', classId, 'trajectory'],
    queryFn: () => AnalyticsAPI.getClassTrajectory(classId),
    enabled: !!classId,
    staleTime: 30_000,
  });
}

export function useClassCorrelations(classId: string) {
  return useQuery({
    queryKey: ['class', classId, 'correlations'],
    queryFn: () => AnalyticsAPI.getClassCorrelations(classId),
    enabled: !!classId,
    staleTime: 300_000,
  });
}

export function useEarlyWarning(classId: string, riskThreshold: number = 0.5) {
  return useQuery({
    queryKey: ['class', classId, 'early-warning', riskThreshold],
    queryFn: () => AnalyticsAPI.getEarlyWarning(classId, riskThreshold),
    enabled: !!classId,
    staleTime: 15_000,
    select: (data: EarlyWarningResponse) => ({
      ...data,
      riskMatrix: toRiskMatrix(data.alerts),
    }),
  });
}

export function useClassAlerts(classId: string) {
  return useQuery({
    queryKey: ['alerts', 'class', classId],
    queryFn: () => AlertsAPI.getClassAlerts(classId),
    enabled: !!classId,
    staleTime: 15_000,
    select: (data: ClassAlertsSummary) => ({
      ...data,
      severityBreakdown: calculateSeverityBreakdown(
        data.student_alerts.flatMap(s => 
          Array(s.total_alerts).fill({ severity: s.high > 0 ? 'high' : s.medium > 0 ? 'medium' : 'low' })
        ) as any
      ),
    }),
  });
}