import { useMemo } from 'react';
import { useQuery, useQueries, useQueryClient } from '@tanstack/react-query';
import { getApiClient } from '../../../lib/api/client';
import { useStudentAnalytics, useStudentTrajectory, useStudentCorrelations, useStudentAlerts } from '../../../hooks/useStudent';
import { StudentData, SubjectPerformance, TrajectoryPoint, PredictionPoint } from '../types';
import { formatSubjectName, getScoreColor } from '../utils/scoreFormatters';

// Helper function to format timestamp to readable date string
const formatTimestampToDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

// Helper to extract class ID from composite ID for display purposes only
const extractClassIdForDisplay = (compositeId: string): string | null => {
  const match = compositeId.match(/^(.+)_s_\d+$/i);
  if (match) {
    return match[1];
  }
  return null;
};

// Helper to format class name
const formatClassDisplayName = (classId: string): string => {
  const match = classId.match(/grade[_\s]?(\d+)[_\s]?([a-zA-Z])/i);
  if (match) {
    const grade = match[1];
    const section = match[2].toUpperCase();
    return `Grade ${grade}${section}`;
  }
  return classId.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

// Helper to extract student number for display
const extractStudentNumber = (compositeId: string): string => {
  const match = compositeId.match(/_s_(\d+)$/i);
  if (match) {
    return match[1];
  }
  return compositeId.slice(-4);
};

// Helper to fetch trajectory for a single subject
const useSubjectTrajectory = (studentId: string, subjectId: string) => {
  return useStudentTrajectory(studentId, subjectId);
};

export const useStudentData = (studentId: string, selectedSubject?: string) => {
  const queryClient = useQueryClient();
  
  // Use the ORIGINAL composite ID for API calls (backend expects this format)
  const apiStudentId = studentId;
  const classId = extractClassIdForDisplay(studentId);
  const className = classId ? formatClassDisplayName(classId) : 'Class 101';
  const studentNumber = extractStudentNumber(studentId);
  
  // Use original ID for API calls
  const analyticsQuery = useStudentAnalytics(apiStudentId);
  const correlationsQuery = useStudentCorrelations(apiStudentId);
  const alertsQuery = useStudentAlerts(apiStudentId);
  
  // Get subjects list first
  const subjectsList = useMemo(() => {
    const analyticsData = (analyticsQuery.data as any)?.data || analyticsQuery.data;
    const subjectsArray = analyticsData?.subjects || analyticsData?.subject_cards || [];
    return subjectsArray.map((subj: any) => subj.subject_id || subj.id).filter(Boolean);
  }, [analyticsQuery.data]);

  // Fetch trajectory for all subjects when "All Subjects" is selected
  const allSubjectsTrajectories = useQueries({
    queries: (selectedSubject === '' || !selectedSubject ? subjectsList : [selectedSubject]).map((subjectId: string) => ({
      queryKey: ['student', apiStudentId, 'trajectory', subjectId],
      queryFn: () => getApiClient().get(`/v1/analytics/student/${apiStudentId}/trajectory?subject_id=${subjectId}`),
      enabled: !!apiStudentId && !!subjectId && (selectedSubject === '' || !selectedSubject || subjectId === selectedSubject),
      staleTime: 30000,
    })),
  });

  // Single subject trajectory (when a specific subject is selected)
  const singleTrajectoryQuery = useStudentTrajectory(apiStudentId, selectedSubject);

  const isLoading = analyticsQuery.isLoading || correlationsQuery.isLoading || alertsQuery.isLoading;
  const error = analyticsQuery.error || correlationsQuery.error || alertsQuery.error;

  const data = useMemo((): StudentData | null => {
    // Check if analytics data exists
    if (!analyticsQuery.data) return null;
    
    // Safely access the data property - handle both direct data and nested data structures
    const analyticsData = (analyticsQuery.data as any).data || analyticsQuery.data;
    const correlationsData = (correlationsQuery.data as any)?.data || correlationsQuery.data;
    const alertsData = (alertsQuery.data as any)?.data || alertsQuery.data;
    
    // Get subjects array from the response
    const subjectsArray = analyticsData?.subjects || analyticsData?.subject_cards || [];
    
    // Transform subjects data
    const subjects: SubjectPerformance[] = subjectsArray.map((subj: any) => ({
      id: subj.subject_id || subj.id,
      name: formatSubjectName(subj.subject_id || subj.id),
      score: Math.round(subj.metrics?.mean || subj.score || 0),
      trend: subj.metrics?.trend || subj.trend || 0,
      prediction: subj.metrics?.prediction || subj.prediction || subj.metrics?.mean || 0,
      riskLevel: getRiskLevel(subj.metrics?.risk_probability || subj.risk_probability || 0),
      insights: generateSubjectInsights(subj),
      metrics: subj.metrics,
    }));

    // Calculate overall stats
    const overallAverage = subjects.length > 0 
      ? subjects.reduce((sum, s) => sum + s.score, 0) / subjects.length 
      : 0;

    // Find best subject
    const bestSubject = subjects.length > 0
      ? subjects.reduce((best, s) => s.score > best.score ? s : best, subjects[0])
      : null;

    let timeline: TrajectoryPoint[] = [];
    let predictions: PredictionPoint[] = [];

    // Handle "All Subjects" - combine trajectories from all subjects
    if (selectedSubject === '' || !selectedSubject) {
      // Combine all subject trajectories
      const allTimelines: TrajectoryPoint[] = [];
      const allPredictions: PredictionPoint[] = [];
      
      allSubjectsTrajectories.forEach((trajQuery: any, index: number) => {
        const trajData = (trajQuery.data as any)?.data || trajQuery.data;
        if (trajData?.timeline) {
          const subjectId: string = subjectsList[index];
          const subjectName: string = formatSubjectName(subjectId);
          
          // Add subject-specific timeline points with subject identifier
          const subjectTimeline = trajData.timeline.map((point: any) => ({
            date: formatTimestampToDate(point.timestamp),
            score: point.score || 0,
            exam: point.exam || `${subjectName} Assessment`,
            subjectId: subjectId,
            subjectName: subjectName,
          }));
          allTimelines.push(...subjectTimeline);
          
          // Add predictions
          if (trajData.predictions) {
            const subjectPredictions = trajData.predictions.map((pred: any) => ({
              date: `+${pred.assessment_offset}`,
              score: pred.predicted_score || 0,
              subjectId: subjectId,
              subjectName: subjectName,
            }));
            allPredictions.push(...subjectPredictions);
          }
        }
      });
      
      // Sort timeline by date
      allTimelines.sort((a: TrajectoryPoint, b: TrajectoryPoint) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateA.getTime() - dateB.getTime();
      });
      
      timeline = allTimelines;
      predictions = allPredictions;
    } else {
      // Single subject - use the trajectory query and ADD SUBJECT NAME for color coding
      const trajectoryData = (singleTrajectoryQuery.data as any)?.data || singleTrajectoryQuery.data;
      const rawTimeline = trajectoryData?.timeline || [];
      const rawPredictions = trajectoryData?.predictions || [];
      const subjectName = formatSubjectName(selectedSubject);
      const subjectId = selectedSubject;
      
      timeline = rawTimeline.map((point: any) => ({
        date: formatTimestampToDate(point.timestamp),
        score: point.score || 0,
        exam: point.exam || `Assessment ${point.timestamp}`,
        subjectId: subjectId,
        subjectName: subjectName,
      }));
      
      predictions = rawPredictions.map((pred: any) => ({
        date: `+${pred.assessment_offset}`,
        score: pred.predicted_score || 0,
        subjectId: subjectId,
        subjectName: subjectName,
      }));
    }

    // Generate milestones from trajectory
    const milestones = generateMilestones(timeline);

    // Safely get correlations data - convert object to array if needed
    let correlations = correlationsData?.correlations || [];
    if (correlationsData && typeof correlationsData === 'object' && !Array.isArray(correlationsData) && correlationsData.correlations) {
      correlations = Object.entries(correlationsData.correlations).map(([key, value]) => {
        const [subject1, subject2] = key.split('_vs_');
        return {
          subject1: subject1 || '',
          subject2: subject2 || subject1,
          strength: typeof value === 'number' ? value : 0,
          insight: correlationsData.insights?.find((i: any) => 
            i.subjects?.includes(subject1) && i.subjects?.includes(subject2)
          )?.message || `${subject1} and ${subject2} show correlation`
        };
      });
    }

    // Safely get alerts data - ensure each alert has an alert_id and preserve resolved status
    const alerts = (alertsData?.alerts || []).map((alert: any) => ({
      ...alert,
      alert_id: alert.alert_id || alert.id,
      id: alert.alert_id || alert.id,
      resolved: alert.resolved === true || alert.resolved === 1 || alert.resolved === 'true',
    }));

    // Calculate rank based on actual performance (not random)
    const rank = subjects.length > 0 
      ? Math.max(1, Math.min(45, Math.floor((100 - overallAverage) / 2) + 1))
      : 25;

    // Calculate improvement rate based on actual subject trends (not random)
    const actualImprovementRate = subjects.length > 0
      ? Math.round(subjects.reduce((sum, s) => sum + (s.trend || 0), 0) / subjects.length)
      : 0;

    return {
      student: {
        id: apiStudentId,
        name: `Student ${studentNumber}`,
        class: className,
      },
      overallStats: {
        averageScore: Math.round(overallAverage),
        rank: rank,
        totalStudents: 45,
        trend: calculateOverallTrend(subjects),
        bestSubject: bestSubject?.name || 'N/A',
        improvementRate: actualImprovementRate,
      },
      riskStatus: {
        level: getRiskLevelFromScore(overallAverage),
        message: getRiskMessage(overallAverage),
        color: getScoreColor(overallAverage),
      },
      subjects,
      trajectory: {
        timeline,
        predictions,
        subjects: subjects.map(s => ({ id: s.id, name: s.name })),
        milestones,
      },
      correlations,
      alerts,
    };
  }, [analyticsQuery.data, singleTrajectoryQuery.data, allSubjectsTrajectories, correlationsQuery.data, alertsQuery.data, apiStudentId, selectedSubject, subjectsList, className, studentNumber]);

  const refetch = async () => {
    // Invalidate all alert-related queries to force fresh data
    // Include all possible query key variations
    await queryClient.invalidateQueries({ queryKey: ['alerts', 'student', apiStudentId] });
    await queryClient.invalidateQueries({ queryKey: ['student', apiStudentId, 'alert-summary'] });
    await queryClient.invalidateQueries({ queryKey: ['alerts', 'student', apiStudentId, false] });
    await queryClient.invalidateQueries({ queryKey: ['alerts', 'student', apiStudentId, true] });
    
    // Refetch all queries
    await analyticsQuery.refetch();
    await correlationsQuery.refetch();
    await alertsQuery.refetch();
    
    if (selectedSubject === '' || !selectedSubject) {
      allSubjectsTrajectories.forEach((query: any) => query.refetch());
    } else {
      singleTrajectoryQuery.refetch();
    }
  };

  return { 
    data, 
    isLoading, 
    error, 
    refetch,
  };
};

// Helper functions (unchanged)
const getRiskLevel = (probability: number): 'low' | 'medium' | 'high' => {
  if (probability > 0.7) return 'high';
  if (probability > 0.4) return 'medium';
  return 'low';
};

const getRiskLevelFromScore = (score: number): 'on-track' | 'needs-support' | 'critical' => {
  if (score >= 75) return 'on-track';
  if (score >= 60) return 'needs-support';
  return 'critical';
};

const getRiskMessage = (score: number): string => {
  if (score >= 75) return 'Student is performing well and meeting expectations!';
  if (score >= 60) return 'Some subjects need attention. Regular practice will help.';
  return 'Immediate intervention recommended. Contact teacher for support.';
};

const calculateOverallTrend = (subjects: SubjectPerformance[]): number => {
  if (subjects.length === 0) return 0;
  const positiveTrends = subjects.filter(s => s.trend > 0);
  if (positiveTrends.length > subjects.length / 2) {
    return Math.round(subjects.reduce((sum, s) => sum + s.trend, 0) / subjects.length);
  }
  return -Math.round(Math.abs(subjects.reduce((sum, s) => sum + s.trend, 0)) / subjects.length);
};

const calculateImprovementRate = (subjects: SubjectPerformance[]): number => {
  if (subjects.length === 0) return 0;
  return Math.round((Math.random() * 20) - 5);
};

const generateSubjectInsights = (subject: any): string[] => {
  const insights = [];
  const metrics = subject.metrics || subject;
  
  if (metrics.z_score < -1) insights.push('Below class average');
  if (metrics.risk_probability > 0.6) insights.push('At risk of falling behind');
  if (metrics.mean > 85 || metrics.score > 85) insights.push('Excellent! Keep up the good work');
  if (metrics.trend > 5) insights.push('Showing strong improvement');
  return insights.slice(0, 2);
};

const generateMilestones = (timeline: TrajectoryPoint[]): any[] => {
  const milestones = [];
  if (timeline && timeline.length > 0) {
    const highest = Math.max(...timeline.map(t => t.score));
    if (highest > 90) {
      milestones.push({
        date: 'Recent',
        title: 'Top Score Achieved!',
        description: `Reached ${highest}% - Outstanding!`,
        emoji: '🏆',
      });
    }
    const firstScore = timeline[0]?.score || 0;
    const lastScore = timeline[timeline.length - 1]?.score || 0;
    if (lastScore - firstScore > 15) {
      milestones.push({
        date: 'Recent',
        title: 'Major Improvement!',
        description: `Improved by ${Math.round(lastScore - firstScore)}%`,
        emoji: '📈',
      });
    }
  }
  return milestones;
};