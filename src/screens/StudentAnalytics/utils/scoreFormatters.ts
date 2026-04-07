// src/screens/StudentAnalytics/utils/scoreFormatters.ts

export const getGradeLetter = (score: number): string => {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

export const getGradeDescription = (score: number): string => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Good';
  if (score >= 70) return 'Satisfactory';
  if (score >= 60) return 'Needs Improvement';
  return 'Critical';
};

export const formatScore = (score: number): string => {
  return `${Math.round(score)}%`;
};

export const getScoreColor = (score: number): 'success' | 'warning' | 'danger' => {
  if (score >= 85) return 'success';
  if (score >= 70) return 'warning';
  return 'danger';
};

export const formatSubjectName = (id: string): string => {
  const names: Record<string, string> = {
    'sub_01': 'Mathematics',
    'sub_02': 'Science',
    'sub_03': 'Literature',
    'sub_04': 'History',
    'sub_05': 'Physics',
    'sub_06': 'Chemistry',
    'overall': 'Overall',
  };
  return names[id] || id.replace('sub_', 'Subject ').toUpperCase();
};