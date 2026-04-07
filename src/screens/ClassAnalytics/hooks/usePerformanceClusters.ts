import { useMemo } from 'react';

interface Cluster {
  id: string;
  name: string;
  size: number;
  averageScore: number;
  characteristics: string[];
  students: Array<{
    id: string;
    name: string;
    score: number;
    strengths?: string[];
    weaknesses?: string[];
  }>;
  recommendation: string;
}

interface PerformanceClustersResult {
  clusters: Cluster[];
  summary: {
    totalClusters: number;
    mostCommonCluster: string;
    diversityScore: number; // How varied the class is
  };
}

// Simplified clustering algorithm for frontend
// In production, this would come from backend API
export const usePerformanceClusters = (data: any, sensitivity: 'low' | 'medium' | 'high' = 'medium'): PerformanceClustersResult => {
  return useMemo(() => {
    if (!data || !data.students || data.students.length === 0) {
      return {
        clusters: [],
        summary: { totalClusters: 0, mostCommonCluster: '', diversityScore: 0 },
      };
    }

    const students = data.students.map((s: any) => ({
      id: s.id,
      name: s.name || `Student ${s.id.slice(-3)}`,
      score: s.score || 0,
      strengths: s.strengths || [],
      weaknesses: s.weaknesses || [],
    }));

    // Sort by score for clustering
    const sorted = [...students].sort((a: { score: number; }, b: { score: number; }) => a.score - b.score);
    
    // Determine number of clusters based on sensitivity
    let numClusters = 3; // Default: low, medium, high performers
    if (sensitivity === 'high') numClusters = 4;
    if (sensitivity === 'low') numClusters = 2;
    
    // Create clusters based on score ranges
    const scoreRanges = [];
    const rangeSize = 100 / numClusters;
    
    for (let i = 0; i < numClusters; i++) {
      const minScore = i * rangeSize;
      const maxScore = (i + 1) * rangeSize;
      scoreRanges.push({ min: minScore, max: maxScore, index: i });
    }
    
    const clusters: Cluster[] = scoreRanges.map((range, idx) => {
      const clusterStudents = students.filter((s: { score: number; }) => s.score >= range.min && s.score < range.max);
      const avgScore = clusterStudents.reduce((sum: number, s: { score: number; }) => sum + s.score, 0) / (clusterStudents.length || 1);
      
      // Generate cluster name based on performance level
      let name = '';
      let characteristics: string[] = [];
      let recommendation = '';
      
      if (avgScore >= 85) {
        name = '🌟 Star Achievers';
        characteristics = ['High performance', 'Strong fundamentals', 'Ready for challenges'];
        recommendation = 'Provide enrichment activities and peer mentoring opportunities';
      } else if (avgScore >= 70) {
        name = '📚 Solid Performers';
        characteristics = ['Meeting expectations', 'Consistent effort', 'Good foundation'];
        recommendation = 'Focus on pushing to next level with advanced practice problems';
      } else if (avgScore >= 55) {
        name = '📖 Developing Learners';
        characteristics = ['Building skills', 'Need consistent practice', 'Showing effort'];
        recommendation = 'Targeted support on fundamentals and regular check-ins';
      } else {
        name = '⚠️ Needs Foundation';
        characteristics = ['Struggling with basics', 'Requires intervention', 'High support needed'];
        recommendation = 'Immediate one-on-one support and remedial materials';
      }
      
      // Add cluster-specific characteristics
      if (clusterStudents.length > students.length / 2) {
        characteristics.push('Majority of class');
      }
      if (clusterStudents.length < 3 && clusterStudents.length > 0) {
        characteristics.push('Small group - personalized attention possible');
      }
      
      return {
        id: `cluster-${idx}`,
        name,
        size: clusterStudents.length,
        averageScore: Math.round(avgScore),
        characteristics,
        students: clusterStudents,
        recommendation,
      };
    });
    
    // Filter out empty clusters
    const nonEmptyClusters = clusters.filter((c: Cluster) => c.size > 0);
    
    // Find most common cluster
    const mostCommon = nonEmptyClusters.reduce((prev: Cluster, curr: Cluster) => 
      curr.size > prev.size ? curr : prev, nonEmptyClusters[0]);
    
    // Calculate diversity score (how spread out students are)
    const variance = students.reduce((sum: number, s: { score: number; }) => sum + Math.pow(s.score - 75, 2), 0) / students.length;
    const diversityScore = Math.min(100, Math.max(0, Math.sqrt(variance) * 2));
    
    return {
      clusters: nonEmptyClusters,
      summary: {
        totalClusters: nonEmptyClusters.length,
        mostCommonCluster: mostCommon?.name || '',
        diversityScore: Math.round(diversityScore),
      },
    };
  }, [data, sensitivity]);
};