import { ClassCard } from './ClassCard';

interface ClassPerformanceGridProps {
  classes: Array<{
    id: string;
    name: string;
    teacher: string;
    studentCount: number;
    averageScore: number;
    trend: number[];
    riskCount: number;
    healthStatus: 'healthy' | 'at-risk' | 'critical';
  }>;
  onClassClick: (classId: string) => void;
}

export const ClassPerformanceGrid = ({ classes, onClassClick }: ClassPerformanceGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {classes.map(classItem => (
        <ClassCard
          key={classItem.id}
          classData={classItem}
          onClick={() => onClassClick(classItem.id)}
        />
      ))}
    </div>
  );
};