import { useQuery } from '@tanstack/react-query';
import { AnalyticsAPI } from '@/lib/api/analytics';

export function useTeacherEffectiveness(teacherId: string, subjectId: string) {
  return useQuery({
    queryKey: ['teacher', teacherId, 'effectiveness', subjectId],
    queryFn: () => AnalyticsAPI.getTeacherEffectiveness(teacherId, subjectId),
    enabled: !!teacherId && !!subjectId,
    staleTime: 300_000, // 5 minutes
  });
}

export function useTeacherComparison(subjectId: string) {
  return useQuery({
    queryKey: ['teachers', 'compare', subjectId],
    queryFn: () => AnalyticsAPI.getTeacherComparison(subjectId),
    enabled: !!subjectId,
    staleTime: 600_000, // 10 minutes - comparison data is relatively static
  });
}