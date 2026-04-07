// src/screens/StudentAnalytics/hooks/useSubjectInsights.ts

import { useMemo } from 'react';
import { SubjectPerformance } from '../types';

interface SubjectInsight {
  subjectId: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  trendAnalysis: string;
}

export const useSubjectInsights = (subjects: SubjectPerformance[]) => {
  return useMemo(() => {
    if (!subjects || subjects.length === 0) return [];

    return subjects.map(subject => {
      const insights: SubjectInsight = {
        subjectId: subject.id,
        strengths: [],
        weaknesses: [],
        recommendations: [],
        trendAnalysis: '',
      };

      // Strength analysis
      if (subject.score >= 85) {
        insights.strengths.push(`${subject.name} is a strong subject`);
        if (subject.score >= 95) {
          insights.strengths.push('Exceptional performance - top of class');
        }
      } else if (subject.score >= 70) {
        insights.strengths.push('Solid understanding of fundamentals');
      }

      // Weakness analysis
      if (subject.score < 60) {
        insights.weaknesses.push('Struggling with core concepts');
        if (subject.score < 40) {
          insights.weaknesses.push('Critical gaps - immediate support needed');
        }
      } else if (subject.score < 70) {
        insights.weaknesses.push('Some concepts need reinforcement');
      }

      // Trend analysis
      if (subject.trend > 5) {
        insights.trendAnalysis = `Showing strong improvement in ${subject.name} (+${subject.trend}%)`;
        insights.recommendations.push('Keep up the momentum with consistent practice');
      } else if (subject.trend < -5) {
        insights.trendAnalysis = `Declining performance in ${subject.name} (${subject.trend}%)`;
        insights.recommendations.push('Schedule extra practice sessions this week');
      } else {
        insights.trendAnalysis = `Performance in ${subject.name} is stable`;
      }

      // Risk-based recommendations
      if (subject.riskLevel === 'high') {
        insights.recommendations.push('Immediate intervention recommended');
        insights.recommendations.push('Contact teacher for personalized support');
      } else if (subject.riskLevel === 'medium') {
        insights.recommendations.push('Regular practice will help improve');
        insights.recommendations.push('Review weak areas with study guides');
      }

      // Excellence recommendations
      if (subject.score >= 85) {
        insights.recommendations.push('Consider peer tutoring to reinforce knowledge');
      }

      // Deduplicate recommendations
      insights.recommendations = [...new Set(insights.recommendations)];

      return insights;
    });
  }, [subjects]);
};

// Helper for individual subject insights
export const getSubjectInsightsForCard = (subject: SubjectPerformance): string[] => {
  const insights = [];
  
  if (subject.score >= 85) insights.push('🎯 Excellence! Keep it up');
  else if (subject.score >= 70) insights.push('📚 Good foundation, room to grow');
  else if (subject.score >= 60) insights.push('⚠️ Needs consistent practice');
  else insights.push('🚨 Immediate attention needed');
  
  if (subject.trend > 3) insights.push('📈 Improving quickly');
  else if (subject.trend < -3) insights.push('📉 Declining - needs focus');
  
  if (subject.prediction > subject.score + 5) insights.push('🎯 On track to improve');
  else if (subject.prediction < subject.score - 5) insights.push('⚠️ Risk of falling behind');
  
  return insights.slice(0, 2); // Return top 2 insights
};