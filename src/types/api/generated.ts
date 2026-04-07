// src/types/api/generated.ts

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  error: string | null;
  meta: {
    trace_id: string;
    latency_ms: number;
  };
}

// Health Check Types
export interface HealthResponse {
  status: string;
  version: string;
  timestamp: number;
}

export interface ReadinessResponse extends HealthResponse {
  services: {
    analytics: string;
    ingestion: string;
    processing: string;
    alert: string;
  };
}

// Ingestion Types
export interface IngestionRecord {
  tenant_id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  exam_id: string;
  score: number;
  attendance_count: number;
  timestamp: number;
}

export interface IngestionResponse {
  status: string;
  accepted: number;
  rejected: number;
  errors?: string[];
}

export interface SingleIngestionResponse {
  status: string;
  deduplicated: boolean;
  ingestion_id: string;
}

// Analytics Types
export interface SubjectMetrics {
  subject_id: string;
  metrics: {
    mean: number;
    z_score: number;
    percentile: number;
    risk_probability: number;
  };
}

export interface StudentAnalytics {
  student_id: string;
  subjects: SubjectMetrics[];
  warnings: string[] | null;
}

export interface TrajectoryPoint {
  timestamp: number;
  score: number;
}

export interface Prediction {
  assessment_offset: number;
  predicted_score: number;
  confidence: number;
}

export interface TrajectoryData {
  student_id: string;
  subject_id: string;
  data_points: number;
  trajectory: {
    trend: 'improving' | 'declining' | 'stable';
    slope: number;
    improvement_rate: string;
    first_score: number;
    latest_score: number;
    change: number;
  };
  predictions: Prediction[];
  timeline: TrajectoryPoint[];
}

export interface CorrelationsData {
  student_id: string;
  subjects_analyzed: string[];
  correlations: Record<string, number>;
  insights: Array<{
    type: string;
    subjects: string[];
    message: string;
    recommendation: string;
  }>;
  subject_averages: Record<string, number>;
  strongest_subject: string;
  weakest_subject: string;
}

export interface StudentAlert {
  student_id: string;
  alert_level: 'info' | 'warning' | 'danger';
  message: string;
  metrics: {
    risk_probability: number;
    z_score: number;
    percentile: number;
  };
  recent_scores: number[];
  recommendations: string[];
}

// Class Analytics Types
export interface BasicClassAnalytics {
  class_id: string;
  mean_score: number;
  standard_deviation: number;
  mean_risk_probability: number;
  risk_ratio: number;
  timestamp: number;
}

export interface AdvancedClassAnalytics extends BasicClassAnalytics {
  clusters: Record<string, number>;
  anomalies: Record<string, number>;
  correlation_matrix: Record<string, number>;
}

export interface ClassTrajectory {
  class_id: string;
  total_students: number;
  analyzed_students: number;
  distribution: {
    improving: number;
    declining: number;
    stable: number;
    improving_percentage: number;
  };
  class_trend: {
    average_slope: number;
    direction: string;
    class_average: number;
    predicted_next_assessment: number;
  };
}

export interface ClassCorrelations {
  class_id: string;
  subjects: string[];
  correlation_matrix: Record<string, number>;
  strongest_correlation: {
    pair: string;
    value: number;
  };
  insight: string;
}

export interface AtRiskStudent {
  student_id: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  risk_probability: number;
  current_score: number;
  trend: number;
  assessments_completed: number;
  urgency: string;
  recommendations: string[];
}

export interface EarlyWarningResponse {
  class_id: string;
  total_students: number;
  at_risk_students: number;
  severity_breakdown: {
    critical: number;
    high: number;
    moderate: number;
  };
  alerts: AtRiskStudent[];
  action_needed: boolean;
  summary: string;
}

// Teacher Analytics Types
export interface TeacherEffectiveness {
  teacher_id: string;
  subject: string;
  classes_taught: number;
  overall_average: number;
  improvement_rate: number;
  risk_reduction_rate: number;
  effectiveness_rating: 'excellent' | 'good' | 'average' | 'needs_improvement';
  rating_description: string;
  best_performing_class: {
    class_id: string;
    avg_score: number;
    avg_improvement: number;
    avg_risk: number;
    student_count: number;
  };
}

export interface TeacherComparison {
  subject: string;
  teachers_analyzed: number;
  teachers: Array<{
    teacher_id: string;
    classes_taught: number;
    overall_average: number;
    improvement_rate: number;
    effectiveness_rating: string;
  }>;
  best_teacher: {
    teacher_id: string;
    improvement_rate: number;
    overall_average: number;
    effectiveness_rating: string;
  };
  insights: string[];
}

// Alert Types
export interface Alert {
  alert_id: string;
  alert_type: 'risk' | 'excellence' | 'trend_warning' | 'anomaly';
  severity: 'high' | 'medium' | 'low';
  metric_used: string;
  metric_value: number;
  recommendation: string;
  timestamp: number;
  resolved: boolean;
  created_at: string;
  subject_id?: string;
  resolution_note?: string;
}

export interface StudentAlertsResponse {
  student_id: string;
  alerts: Alert[];
  count: number;
}

export interface ClassAlertsSummary {
  class_id: string;
  summary: {
    students_with_alerts: number;
    total_active_alerts: number;
    high_priority: number;
    medium_priority: number;
  };
  student_alerts: Array<{
    student_id: string;
    total_alerts: number;
    high: number;
    medium: number;
    low: number;
    alert_types: string[];
  }>;
}

export interface AlertThresholds {
  z_score_risk: { low: number; medium: number; high: number; enabled: boolean };
  z_score_excellence: { low: number; medium: number; high: number; enabled: boolean };
  percentile: { low: number; medium: number; high: number; enabled: boolean };
  risk_probability: { low: number; medium: number; high: number; enabled: boolean };
  trend_slope: { low: number; medium: number; high: number; enabled: boolean };
  anomaly_score: { low: number; medium: number; high: number; enabled: boolean };
}

export interface ThresholdUpdate {
  metric: string;
  low_threshold: number;
  medium_threshold: number;
  high_threshold: number;
  enabled: boolean;
}