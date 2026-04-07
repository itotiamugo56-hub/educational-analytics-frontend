import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';

interface HeatmapData {
  students: Array<{ id: string; name: string }>;
  subjects: Array<{ id: string; name: string }>;
  scores: number[][]; // students × subjects
}

interface PerformanceHeatmapProps {
  data: HeatmapData;
  onCellClick: (studentId: string, subjectId: string) => void;
}

export const PerformanceHeatmap = ({ data, onCellClick }: PerformanceHeatmapProps) => {
  const [hoveredCell, setHoveredCell] = useState<{ student: number; subject: number } | null>(null);

  // Structured logging for debugging
  useEffect(() => {
    console.group('🔍 PerformanceHeatmap - Data Debug');
    console.log('Students:', data.students?.length || 0);
    console.log('Subjects:', data.subjects?.length || 0);
    console.log('Scores matrix:', data.scores?.length || 0, 'rows x', data.scores?.[0]?.length || 0, 'cols');
    console.groupEnd();
  }, [data]);

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'bg-emerald-500';
    if (score >= 70) return 'bg-emerald-300';
    if (score >= 55) return 'bg-amber-400';
    if (score >= 40) return 'bg-orange-400';
    return 'bg-rose-500';
  };

  const getScoreEmoji = (score: number) => {
    if (score >= 85) return '🌟';
    if (score >= 70) return '👍';
    if (score >= 55) return '📚';
    if (score >= 40) return '⚠️';
    return '🚨';
  };

  // Show loading/empty state if data is invalid
  if (!data.students?.length || !data.subjects?.length || !data.scores?.length) {
    return (
      <Card variant="elevated" className="p-8 text-center">
        <Typography variant="body" className="text-gray-600">
          No heatmap data available
        </Typography>
      </Card>
    );
  }

  return (
    <Card variant="elevated" className="overflow-hidden shadow-lg">
      <div className="p-6">
        <div className="overflow-x-auto overflow-y-auto max-h-150">
          <table className="min-w-full border-collapse">
            {/* Header */}
            <thead className="sticky top-0 z-20 bg-gray-50 shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-gray-50 p-3 text-left border-b border-gray-200">
                  <Typography variant="caption" className="font-semibold text-sm text-gray-700">
                    Student
                  </Typography>
                </th>
                {data.subjects.map((subject) => (
                  <th 
                    key={subject.id} 
                    className="p-3 text-center min-w-22.5 border-b border-gray-200"
                  >
                    <Typography variant="caption" className="font-semibold text-sm text-gray-700">
                      {subject.name}
                    </Typography>
                  </th>
                ))}
              </tr>
            </thead>
            
            {/* Body */}
            <tbody>
              {data.students.map((student, studentIdx) => {
                const isEvenRow = studentIdx % 2 === 0;
                
                return (
                  <tr 
                    key={student.id} 
                    className={`transition-colors ${
                      isEvenRow ? 'bg-white' : 'bg-gray-50/80'
                    } hover:bg-blue-50/50`}
                  >
                    <td className="sticky left-0 z-10 p-3 border-r border-gray-100 bg-inherit">
                      <Typography variant="caption" className="text-sm font-medium text-gray-800">
                        {student.name}
                      </Typography>
                    </td>
                    {data.subjects.map((subject, subjectIdx) => {
                      const score = data.scores[studentIdx]?.[subjectIdx] || 0;
                      const isHovered = hoveredCell?.student === studentIdx && hoveredCell?.subject === subjectIdx;
                      
                      return (
                        <td key={`${student.id}-${subject.id}`} className="p-2 text-center">
                          <Tooltip
                            content={
                              <div className="text-center p-2">
                                <div className="font-semibold text-sm">{student.name}</div>
                                <div className="text-xs text-gray-600">{subject.name}</div>
                                <div className="text-xl mt-1 font-bold">{Math.round(score)}%</div>
                                <div className="text-sm mt-1">{getScoreEmoji(score)}</div>
                              </div>
                            }
                          >
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              className={`w-14 h-14 mx-auto cursor-pointer rounded-xl transition-all flex items-center justify-center shadow-sm ${
                                getScoreColor(score)
                              } ${isHovered ? 'ring-2 ring-blue-400 ring-offset-2 shadow-md' : ''}`}
                              onMouseEnter={() => setHoveredCell({ student: studentIdx, subject: subjectIdx })}
                              onMouseLeave={() => setHoveredCell(null)}
                              onClick={() => onCellClick(student.id, subject.id)}
                            >
                              <span className="text-white font-bold text-sm">
                                {Math.round(score)}
                              </span>
                            </motion.div>
                          </Tooltip>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="mt-6 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-emerald-500 shadow-sm" />
            <Typography variant="caption" className="text-xs text-gray-600">85-100% (Excellent)</Typography>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-emerald-300 shadow-sm" />
            <Typography variant="caption" className="text-xs text-gray-600">70-84% (Good)</Typography>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-amber-400 shadow-sm" />
            <Typography variant="caption" className="text-xs text-gray-600">55-69% (Average)</Typography>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-orange-400 shadow-sm" />
            <Typography variant="caption" className="text-xs text-gray-600">40-54% (Below Average)</Typography>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-rose-500 shadow-sm" />
            <Typography variant="caption" className="text-xs text-gray-600">0-39% (Needs Improvement)</Typography>
          </div>
        </div>
      </div>
    </Card>
  );
};