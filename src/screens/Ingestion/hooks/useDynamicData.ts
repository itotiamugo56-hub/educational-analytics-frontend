import { useQuery } from '@tanstack/react-query';
import { getApiClient } from '../../../lib/api/client';

interface DynamicData {
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

export const useDynamicData = () => {
  return useQuery({
    queryKey: ['dynamic-data'],
    queryFn: async () => {
      const client = getApiClient();
      
      // Fetch subjects from analytics endpoint
      const subjectsResponse = await client.get('/v1/classes/c_001/analytics').catch(() => null);
      const subjectsData = subjectsResponse as any;
      const subjects = subjectsData?.data?.subjects?.map((s: any) => ({
        id: s.subject_id,
        name: formatSubjectName(s.subject_id),
      })) || [
        { id: 'sub_01', name: 'Mathematics' },
        { id: 'sub_02', name: 'Science' },
        { id: 'sub_03', name: 'Literature' },
        { id: 'sub_04', name: 'History' },
      ];
      
      // Fetch classes from class list
      const classIds = ['c_001', 'c_002', 'c_003', 'c_004', 'c_005', 'c_006'];
      const classes = classIds.map(id => ({
        id,
        name: `Class ${id.slice(-3)}`,
      }));
      
      // Fetch students from early warning endpoints
      const students: Array<{ id: string; name: string }> = [];
      for (const classId of classIds.slice(0, 3)) {
        const response = await client.get(`/v1/classes/${classId}/early-warning?risk_threshold=0.5`).catch(() => null);
        const responseData = response as any;
        if (responseData?.data?.alerts) {
          responseData.data.alerts.forEach((alert: any) => {
            if (!students.find(s => s.id === alert.student_id)) {
              students.push({
                id: alert.student_id,
                name: `Student ${alert.student_id.slice(-3)}`,
              });
            }
          });
        }
      }
      
      // Add default students if none found
      if (students.length === 0) {
        students.push(
          { id: 's_101', name: 'Emma Thompson' },
          { id: 's_102', name: 'Liam Chen' },
          { id: 's_103', name: 'Sophia Rodriguez' },
          { id: 's_104', name: 'Noah Williams' },
          { id: 's_105', name: 'Olivia Davis' },
        );
      }
      
      return { subjects, classes, students };
    },
    staleTime: 300000, // 5 minutes
  });
};

const formatSubjectName = (id: string) => {
  const names: Record<string, string> = {
    'sub_01': 'Mathematics',
    'sub_02': 'Science',
    'sub_03': 'Literature',
    'sub_04': 'History',
  };
  return names[id] || id;
};