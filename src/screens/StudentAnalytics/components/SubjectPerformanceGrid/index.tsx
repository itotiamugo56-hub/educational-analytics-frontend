// src/screens/StudentAnalytics/components/SubjectPerformanceGrid/index.tsx

import { motion } from 'framer-motion';
import { SubjectCard } from './SubjectCard';
import { SubjectPerformance } from '../../types';

interface SubjectPerformanceGridProps {
  subjects: SubjectPerformance[];
  onSubjectClick: (subjectId: string) => void;
}

export const SubjectPerformanceGrid = ({ subjects, onSubjectClick }: SubjectPerformanceGridProps) => {
  if (!subjects || subjects.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary">
        <p>No subject data available</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {subjects.map((subject, idx) => (
        <motion.div
          key={subject.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
        >
          <SubjectCard
            subject={subject}
            onClick={() => onSubjectClick(subject.id)}
          />
        </motion.div>
      ))}
    </div>
  );
};