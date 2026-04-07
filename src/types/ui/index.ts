// UI-SPECIFIC DERIVED TYPES

export type PerformanceBand = 'excellent' | 'good' | 'at_risk' | 'critical';

export interface SubjectCardData {
  subject_id: string;
  mean: number;
  z_score: number;
  percentile: number;
  risk_probability: number;
  performance_band: PerformanceBand;
  trend_delta: number; // Calculated from trajectory
  color: string; // CSS variable
  predicted_next?: number;
  prediction_confidence?: number;
}

export interface RiskMatrixZone {
  title: string;
  students: StudentChipData[];
  color: string;
}

export interface StudentChipData {
  student_id: string;
  risk_probability: number;
  current_score: number;
  subject_id?: string;
}

export interface TimelineEvent {
  id: string;
  date: Date;
  severity: 'high' | 'medium' | 'low';
  message: string;
  resolved: boolean;
  resolution_note?: string;
  actionable: boolean;
}

export interface AlertSummaryData {
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
}

export interface TeacherScorecardData {
  teacher_id: string;
  rating: 'excellent' | 'good' | 'average' | 'needs_improvement';
  rating_description: string;
  overall_average: number;
  improvement_rate: number;
  risk_reduction_rate: number;
  classes_taught: number;
  best_class?: {
    class_id: string;
    avg_score: number;
  };
}