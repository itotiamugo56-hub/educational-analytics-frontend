import { useMemo } from 'react';

interface Student {
  id: string;
  name: string;
  score: number;
  riskLevel: 'high' | 'medium' | 'low';
  riskProbability: number;
  trend: number;
  needsIntervention: boolean;
  attendance?: number;
  improvementRate?: number;
}

interface RiskAnalysisResult {
  students: Student[];
  quadrants: {
    critical: Student[];
    watch: Student[];
    steady: Student[];
    excellent: Student[];
  };
  summary: {
    totalAtRisk: number;
    percentageAtRisk: number;
    averageRiskScore: number;
    criticalCount: number;
    watchCount: number;
  };
  recommendations: string[];
  needsInterventionCount: number;
}

export const useRiskAnalysis = (data: any, threshold: number = 0.5): RiskAnalysisResult => {
  return useMemo(() => {
    // Get students from data.students
    const studentsList = data?.students || [];
    
    if (!studentsList || studentsList.length === 0) {
      return {
        students: [],
        quadrants: { critical: [], watch: [], steady: [], excellent: [] },
        summary: { totalAtRisk: 0, percentageAtRisk: 0, averageRiskScore: 0, criticalCount: 0, watchCount: 0 },
        recommendations: [],
        needsInterventionCount: 0,
      };
    }

    // Update needsIntervention based on threshold
    const studentsWithRisk: Student[] = studentsList.map((student: Student) => ({
      ...student,
      needsIntervention: student.riskProbability > threshold,
    }));

    // Count students needing intervention based on slider threshold
    const needsInterventionCount = studentsWithRisk.filter(s => s.needsIntervention).length;

    // Group into quadrants (these are based on riskLevel, not affected by threshold)
    const quadrants = {
      critical: studentsWithRisk.filter((s: Student) => s.riskLevel === 'high' && s.score < 60),
      watch: studentsWithRisk.filter((s: Student) => (s.riskLevel === 'medium') || (s.riskLevel === 'high' && s.score >= 60)),
      steady: studentsWithRisk.filter((s: Student) => s.riskLevel === 'low' && s.score >= 60 && s.score < 85),
      excellent: studentsWithRisk.filter((s: Student) => s.score >= 85),
    };

    // Calculate summary statistics
    const totalAtRisk = quadrants.critical.length + quadrants.watch.length;
    const averageRiskScore = studentsWithRisk.reduce((sum: number, s: Student) => sum + s.riskProbability, 0) / studentsWithRisk.length;

    // Generate recommendations based on risk patterns
    const recommendations: string[] = [];
    if (quadrants.critical.length > 5) {
      recommendations.push(`🔴 ${quadrants.critical.length} students need immediate intervention - schedule one-on-one sessions`);
    }
    if (quadrants.watch.length > 8) {
      recommendations.push(`🟡 Large group (${quadrants.watch.length}) showing early warning signs - consider small group support`);
    }
    if (quadrants.excellent.length > 5) {
      recommendations.push(`🌟 ${quadrants.excellent.length} students ready for advanced material - offer enrichment activities`);
    }
    if (averageRiskScore > 0.5) {
      recommendations.push(`📊 Overall class risk is elevated - review teaching strategies for struggling topics`);
    }
    if (recommendations.length === 0) {
      recommendations.push(`✅ Class is in good shape - maintain current approach and monitor weekly`);
    }

    return {
      students: studentsWithRisk,
      quadrants,
      summary: {
        totalAtRisk,
        percentageAtRisk: Math.round((totalAtRisk / studentsWithRisk.length) * 100),
        averageRiskScore: Math.round(averageRiskScore * 100) / 100,
        criticalCount: quadrants.critical.length,
        watchCount: quadrants.watch.length,
      },
      recommendations,
      needsInterventionCount,
    };
  }, [data, threshold]);
};