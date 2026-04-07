// src/utils/transforms.ts
import { SubjectMetrics, Alert, AtRiskStudent } from '@/types/api/generated';

export type PerformanceBand = 'excellent' | 'good' | 'at_risk' | 'critical';

export interface SubjectCardData extends SubjectMetrics {
  trend_delta: number;
  performance_band: PerformanceBand;
  color: string;
}

export function calculatePerformanceBand(z_score: number, risk_probability: number): PerformanceBand {
  if (z_score >= 1.5) return 'excellent';
  if (z_score >= 0.5) return 'good';
  if (risk_probability >= 0.85) return 'critical';
  if (risk_probability >= 0.5) return 'at_risk';
  return 'good';
}

export function getPerformanceBandColor(band: PerformanceBand): string {
  const colors = {
    excellent: 'var(--color-success)',
    good: 'var(--color-primary)',
    at_risk: 'var(--color-warning)',
    critical: 'var(--color-danger)',
  };
  return colors[band];
}

export function toSubjectCards(
  subjects: SubjectMetrics[],
  trajectories?: Map<string, number>
): SubjectCardData[] {
  return subjects.map((subject) => {
    const trend_delta = trajectories?.get(subject.subject_id) || 0;
    const band = calculatePerformanceBand(
      subject.metrics.z_score,
      subject.metrics.risk_probability
    );
    
    return {
      ...subject,
      trend_delta,
      performance_band: band,
      color: getPerformanceBandColor(band),
    };
  });
}

export interface RiskMatrixGroup {
  students: AtRiskStudent[];
  count: number;
  severity: 'critical' | 'high' | 'moderate' | 'low';
}

export function toRiskMatrix(alerts: AtRiskStudent[]): {
  critical: RiskMatrixGroup;
  high: RiskMatrixGroup;
  moderate: RiskMatrixGroup;
  low: RiskMatrixGroup;
} {
  const groups = {
    critical: { students: [] as AtRiskStudent[], count: 0, severity: 'critical' as const },
    high: { students: [] as AtRiskStudent[], count: 0, severity: 'high' as const },
    moderate: { students: [] as AtRiskStudent[], count: 0, severity: 'moderate' as const },
    low: { students: [] as AtRiskStudent[], count: 0, severity: 'low' as const },
  };

  alerts.forEach((alert) => {
    groups[alert.severity].students.push(alert);
    groups[alert.severity].count++;
  });

  return groups;
}

export interface TimelineEvent {
  date: Date;
  severity: string;
  message: string;
  resolved: boolean;
  alert_id: string;
}

export function toTimelineEvents(alerts: Alert[]): TimelineEvent[] {
  return alerts
    .map((alert) => ({
      date: new Date(alert.timestamp * 1000),
      severity: alert.severity,
      message: alert.recommendation,
      resolved: alert.resolved,
      alert_id: alert.alert_id,
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function calculateSeverityBreakdown(alerts: Alert[]): {
  high: number;
  medium: number;
  low: number;
  total: number;
} {
  const breakdown = { high: 0, medium: 0, low: 0, total: alerts.length };
  alerts.forEach((alert) => {
    if (alert.severity === 'high') breakdown.high++;
    if (alert.severity === 'medium') breakdown.medium++;
    if (alert.severity === 'low') breakdown.low++;
  });
  return breakdown;
}