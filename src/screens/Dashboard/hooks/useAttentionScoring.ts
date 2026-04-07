import { useMemo } from 'react';

interface AttentionItem {
  id: string;
  type: 'risk' | 'excellence' | 'anomaly';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  actionUrl: string;
  isNew: boolean;
  score: number; // 0-100, higher = more attention needed
}

export const useAttentionScoring = (data: any): AttentionItem[] => {
  return useMemo(() => {
    if (!data) return [];

    const items: AttentionItem[] = [];

    // 1. Critical risk alerts from recentAlerts (highest priority)
    if (data.recentAlerts && Array.isArray(data.recentAlerts)) {
      data.recentAlerts
        .filter((alert: any) => alert.severity === 'high' && !alert.resolved)
        .forEach((alert: any, idx: number) => {
          // Extract student ID from alert_id or use a fallback
          const studentId = alert.alert_id?.split('_')[0] || 'unknown';
          
          items.push({
            id: alert.alert_id,
            type: 'risk',
            severity: 'critical',
            message: alert.recommendation?.split('\n')[0] || `${alert.metric_used}: ${alert.metric_value.toFixed(1)}`,
            actionUrl: `/students/${studentId}`,
            isNew: isNewAlert(alert.created_at),
            score: 95 - idx * 5, // Slightly decreasing score for multiple alerts
          });
        });
    }

    // 2. Medium risk alerts (warning level)
    if (data.recentAlerts && Array.isArray(data.recentAlerts)) {
      data.recentAlerts
        .filter((alert: any) => alert.severity === 'medium' && !alert.resolved)
        .forEach((alert: any, idx: number) => {
          const studentId = alert.alert_id?.split('_')[0] || 'unknown';
          
          items.push({
            id: alert.alert_id,
            type: 'risk',
            severity: 'warning',
            message: alert.recommendation?.split('\n')[0] || `${alert.metric_used}: ${alert.metric_value.toFixed(1)}`,
            actionUrl: `/students/${studentId}`,
            isNew: isNewAlert(alert.created_at),
            score: 60 - idx * 5,
          });
        });
    }

    // 3. Excellence spotlight (positive reinforcement from high-performing classes)
    if (data.classes && Array.isArray(data.classes)) {
      const excellentClasses = data.classes
        .filter((c: any) => c.averageScore > 85)
        .slice(0, 3);
      
      excellentClasses.forEach((c: any, idx: number) => {
        items.push({
          id: `excellence-${c.id}`,
          type: 'excellence',
          severity: 'info',
          message: `${c.name} is performing excellently with ${c.averageScore.toFixed(0)}% average!`,
          actionUrl: `/classes/${c.id}`,
          isNew: idx === 0,
          score: 50 - idx * 10,
        });
      });
    }

    // 4. Class at-risk alerts
    if (data.classHealth && data.classHealth.atRisk > 0) {
      const atRiskClasses = data.classes?.filter((c: any) => c.healthStatus === 'at-risk') || [];
      atRiskClasses.slice(0, 2).forEach((c: any, idx: number) => {
        items.push({
          id: `at-risk-${c.id}`,
          type: 'risk',
          severity: 'warning',
          message: `${c.name} has ${c.riskCount} at-risk students`,
          actionUrl: `/classes/${c.id}`,
          isNew: idx === 0,
          score: 55 - idx * 5,
        });
      });
    }

    // 5. Critical classes
    if (data.classHealth && data.classHealth.critical > 0) {
      const criticalClasses = data.classes?.filter((c: any) => c.healthStatus === 'critical') || [];
      criticalClasses.slice(0, 2).forEach((c: any, idx: number) => {
        items.push({
          id: `critical-${c.id}`,
          type: 'risk',
          severity: 'critical',
          message: `${c.name} needs immediate attention - average score ${c.averageScore.toFixed(0)}%`,
          actionUrl: `/classes/${c.id}`,
          isNew: idx === 0,
          score: 85 - idx * 5,
        });
      });
    }

    // Sort by score descending (highest priority first)
    return items.sort((a, b) => b.score - a.score);
  }, [data]);
};

const isNewAlert = (createdAt: string) => {
  if (!createdAt) return false;
  try {
    const hoursSince = (Date.now() - new Date(createdAt).getTime()) / 3600000;
    return hoursSince < 24;
  } catch {
    return false;
  }
};