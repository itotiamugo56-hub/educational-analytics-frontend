// src/screens/StudentAnalytics/hooks/useRecommendationEngine.ts

import { useMemo } from 'react';
import { Recommendation, SubjectPerformance, Alert } from '../types';

interface UseRecommendationEngineProps {
  subjects: SubjectPerformance[];
  alerts: Alert[];
  overallAverage: number;
}

export const useRecommendationEngine = ({
  subjects,
  alerts,
  overallAverage,
}: UseRecommendationEngineProps): Recommendation[] => {
  return useMemo(() => {
    const recommendations: Recommendation[] = [];
    let id = 1;

    // 1. High priority: Critical risk alerts
    const criticalAlerts = alerts.filter(a => a.severity === 'high' && !a.resolved);
    criticalAlerts.forEach(alert => {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'high',
        title: '⚠️ Urgent: Student Needs Support',
        description: alert.message,
        action: 'View Details',
        expectedOutcome: 'Address critical learning gaps',
        successRate: 85,
      });
    });

    // 2. High priority: Subjects with critical risk
    const criticalSubjects = subjects.filter(s => s.riskLevel === 'high' && s.score < 60);
    criticalSubjects.forEach(subject => {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'high',
        title: `Intensive Support Needed: ${subject.name}`,
        description: `Current score ${subject.score}% is significantly below target. Immediate intervention recommended.`,
        action: 'Create Study Plan',
        expectedOutcome: `Improve ${subject.name} by 15% in 4 weeks`,
        successRate: 75,
      });
    });

    // 3. Medium priority: Subjects with negative trend
    const decliningSubjects = subjects.filter(s => s.trend < -5);
    decliningSubjects.forEach(subject => {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'medium',
        title: `Declining Performance: ${subject.name}`,
        description: `Scores have dropped ${Math.abs(subject.trend)}% recently. Early intervention can reverse this trend.`,
        action: 'Schedule Review Session',
        expectedOutcome: `Stabilize ${subject.name} scores`,
        successRate: 88,
      });
    });

    // 4. Medium priority: Subjects with medium risk
    const mediumRiskSubjects = subjects.filter(s => s.riskLevel === 'medium');
    mediumRiskSubjects.forEach(subject => {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'medium',
        title: `Support Needed: ${subject.name}`,
        description: `Score at ${subject.score}% shows room for improvement. Regular practice will help.`,
        action: 'Get Practice Materials',
        expectedOutcome: `Reach 75% in ${subject.name}`,
        successRate: 92,
      });
    });

    // 5. Low priority: Excellence opportunities
    const topSubjects = subjects.filter(s => s.score >= 85);
    topSubjects.forEach(subject => {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'low',
        title: `Excellence in ${subject.name}!`,
        description: `Outstanding performance! Consider peer tutoring to reinforce and share knowledge.`,
        action: 'Become a Tutor',
        expectedOutcome: 'Strengthen mastery through teaching',
        successRate: 95,
      });
    });

    // 6. General improvement recommendation (if overall average < 70)
    if (overallAverage < 70 && recommendations.filter(r => r.priority === 'high').length === 0) {
      recommendations.push({
        id: `rec-${id++}`,
        priority: 'medium',
        title: 'Overall Improvement Plan',
        description: 'Structured study schedule can boost all subjects by 10% in 6 weeks',
        action: 'Create Study Plan',
        expectedOutcome: '10% improvement across all subjects',
        successRate: 82,
      });
    }

    // Sort by priority: high > medium > low
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [subjects, alerts, overallAverage]);
};