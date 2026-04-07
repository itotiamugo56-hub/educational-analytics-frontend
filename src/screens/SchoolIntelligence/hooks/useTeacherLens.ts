import { useMemo } from 'react';

interface TeacherData {
  teachers: Array<{
    id: string;
    name: string;
    subject: string;
    averageScore: number;
    improvementRate: number;
    riskReductionRate: number;
    effectivenessRating: 'excellent' | 'good' | 'average' | 'needs_improvement';
    classesTaught: number;
    studentsCount: number;
    topPerformingClass: string;
    trends: number[];
  }>;
  bestTeacher: string;
  mostImprovedTeacher: string;
}

export const useTeacherLens = (schoolData: any): TeacherData => {
  return useMemo(() => {
    // Check if we have real teacher data from the backend
    if (schoolData?.teachers && schoolData.teachers.length > 0) {
      // Use real teacher data from the backend
      const teachers = schoolData.teachers.map((teacher: any, idx: number) => {
        const avgScore = teacher.averageScore || 70;
        
        let effectivenessRating: 'excellent' | 'good' | 'average' | 'needs_improvement' = 'average';
        if (avgScore >= 85) effectivenessRating = 'excellent';
        else if (avgScore >= 75) effectivenessRating = 'good';
        else if (avgScore >= 60) effectivenessRating = 'average';
        else effectivenessRating = 'needs_improvement';
        
        // Generate trend data based on average score
        const trends = Array(6).fill(null).map((_, i) => {
          const base = avgScore - 10 + i * 2;
          return Math.min(98, Math.max(45, base + (Math.random() * 6) - 3));
        });
        
        // Calculate improvement rate based on trend
        const improvementRate = Math.max(-8, Math.min(15, Math.round((trends[trends.length - 1] - trends[0]) / 5)));
        
        // Calculate risk reduction rate based on average score
        const riskReductionRate = Math.max(0, Math.min(40, Math.round(15 + (avgScore - 60) / 2)));
        
        return {
          id: teacher.id,
          name: teacher.name,
          subject: teacher.subject,
          averageScore: avgScore,
          improvementRate,
          riskReductionRate,
          effectivenessRating,
          classesTaught: teacher.classes?.length || 2,
          studentsCount: 56,
          topPerformingClass: teacher.classes?.[0] || `Class ${idx + 1}`,
          trends,
        };
      });
      
      // Sort for best teacher
      const sortedByEffectiveness = [...teachers].sort((a, b) => {
        const order: Record<string, number> = { excellent: 4, good: 3, average: 2, needs_improvement: 1 };
        return order[b.effectivenessRating] - order[a.effectivenessRating];
      });
      
      const sortedByImprovement = [...teachers].sort((a, b) => b.improvementRate - a.improvementRate);
      
      return {
        teachers,
        bestTeacher: sortedByEffectiveness[0]?.name || '',
        mostImprovedTeacher: sortedByImprovement[0]?.name || '',
      };
    }
    
    // Fallback: use mock teacher data based on classes
    if (!schoolData || !schoolData.classes) {
      return {
        teachers: [],
        bestTeacher: '',
        mostImprovedTeacher: '',
      };
    }

    // Mock teacher data based on classes
    const teacherNames = [
      { id: 'teacher_001', name: 'Ms. Johnson', subject: 'Mathematics' },
      { id: 'teacher_002', name: 'Mr. Chen', subject: 'Science' },
      { id: 'teacher_003', name: 'Ms. Rodriguez', subject: 'Literature' },
      { id: 'teacher_004', name: 'Dr. Williams', subject: 'History' },
      { id: 'teacher_005', name: 'Mrs. Davis', subject: 'Mathematics' },
      { id: 'teacher_006', name: 'Mr. Kumar', subject: 'Science' },
    ];
    
    // Group classes by teacher (simplified - each teacher gets 1-2 classes)
    const teachers = teacherNames.slice(0, schoolData.classes?.length || 4).map((teacher, idx) => {
      const teacherClasses = schoolData.classes?.filter((_: any, i: number) => 
        Math.floor(i / 2) === idx || i === idx
      ).slice(0, 2);
      
      let totalScore = 0;
      let totalStudents = 0;
      let previousScore = 65 + Math.random() * 15;
      let currentScore = 0;
      
      teacherClasses?.forEach((cls: any) => {
        if (cls.averageScore) {
          totalScore += cls.averageScore;
          totalStudents += cls.studentCount || 25;
          currentScore += cls.averageScore;
        }
      });
      
      const avgScore = teacherClasses?.length > 0 ? totalScore / teacherClasses.length : 70 + Math.random() * 15;
      currentScore = avgScore;
      
      const improvementRate = Math.max(-8, Math.min(15, Math.round((currentScore - previousScore) * 100) / 100));
      const riskReductionRate = Math.max(0, Math.min(40, Math.round(15 + Math.random() * 20)));
      
      let effectivenessRating: 'excellent' | 'good' | 'average' | 'needs_improvement' = 'average';
      if (avgScore >= 85) effectivenessRating = 'excellent';
      else if (avgScore >= 75) effectivenessRating = 'good';
      else if (avgScore >= 60) effectivenessRating = 'average';
      else effectivenessRating = 'needs_improvement';
      
      // Generate trend data (last 6 months)
      const trends = Array(6).fill(null).map((_, i) => {
        const base = avgScore - 10 + i * 2;
        return Math.min(98, Math.max(45, base + (Math.random() * 6) - 3));
      });
      
      return {
        id: teacher.id,
        name: teacher.name,
        subject: teacher.subject,
        averageScore: Math.round(avgScore),
        improvementRate,
        riskReductionRate,
        effectivenessRating,
        classesTaught: teacherClasses?.length || 1,
        studentsCount: totalStudents || 25,
        topPerformingClass: teacherClasses?.[0]?.name || `Class ${idx + 1}`,
        trends,
      };
    });
    
    // Sort for best teacher
    const sortedByEffectiveness = [...teachers].sort((a, b) => {
      const order: Record<string, number> = { excellent: 4, good: 3, average: 2, needs_improvement: 1 };
      return order[b.effectivenessRating] - order[a.effectivenessRating];
    });
    
    const sortedByImprovement = [...teachers].sort((a, b) => b.improvementRate - a.improvementRate);
    
    return {
      teachers,
      bestTeacher: sortedByEffectiveness[0]?.name || '',
      mostImprovedTeacher: sortedByImprovement[0]?.name || '',
    };
  }, [schoolData]);
};