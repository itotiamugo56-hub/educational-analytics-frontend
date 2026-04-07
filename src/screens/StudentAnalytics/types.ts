// src/screens/StudentAnalytics/types.ts

export interface Student {
  id: string;
  name: string;
  class: string;
  avatar?: string;
}

export interface SubjectPerformance {
  id: string;
  name: string;
  score: number;
  trend: number;
  prediction: number;
  riskLevel: 'low' | 'medium' | 'high';
  insights: string[];
  metrics?: {
    mean: number;
    z_score: number;
    percentile: number;
    risk_probability: number;
  };
}

export interface OverallStats {
  averageScore: number;
  rank: number;
  totalStudents: number;
  trend: number;
  bestSubject: string;
  improvementRate: number;
}

export interface RiskStatus {
  level: 'on-track' | 'needs-support' | 'critical';
  message: string;
  color: 'success' | 'warning' | 'danger';
}

export interface TrajectoryPoint {
  date: string;
  score: number;
  exam: string;
  subjectId?: string;
  subjectName?: string;
}

export interface PredictionPoint {
  date: string;
  score: number;
  subjectId?: string;
  subjectName?: string;
}

export interface Milestone {
  date: string;
  title: string;
  description: string;
  emoji: string;
}

export interface Correlation {
  subject1: string;
  subject2: string;
  strength: number;
  insight: string;
}

export interface Alert {
  id: string;
  type: 'risk' | 'excellence' | 'anomaly';
  severity: 'high' | 'medium' | 'low';
  message: string;
  recommendation: string;
  resolved: boolean;
  created_at: string;
  resolved_at?: string;
  resolution_note?: string;
}

export interface Recommendation {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
  expectedOutcome: string;
  successRate?: number;
}

export interface StudentData {
  student: Student;
  overallStats: OverallStats;
  riskStatus: RiskStatus;
  subjects: SubjectPerformance[];
  trajectory: {
    timeline: TrajectoryPoint[];
    predictions: PredictionPoint[];
    subjects: Array<{ id: string; name: string }>;
    milestones: Milestone[];
  };
  correlations: Correlation[];
  alerts: Alert[];
}