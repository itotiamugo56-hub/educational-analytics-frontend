import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Button } from '../../../../components/ui/primitives/Button';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { 
  UserGroupIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  StarIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

interface TeacherLensProps {
  data: {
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
  };
  onTeacherClick: (teacherId: string) => void;
}

export const TeacherLens = ({ data, onTeacherClick }: TeacherLensProps) => {
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'ranking' | 'improvement'>('ranking');

  const getEffectivenessColor = (rating: string): 'success' | 'warning' | 'danger' | 'neutral' => {
    if (rating === 'excellent') return 'success';
    if (rating === 'good') return 'neutral';
    if (rating === 'average') return 'warning';
    return 'danger';
  };

  const getEffectivenessLabel = (rating: string) => {
    if (rating === 'excellent') return '🏆 Excellent';
    if (rating === 'good') return '👍 Good';
    if (rating === 'average') return '📊 Average';
    return '⚠️ Needs Improvement';
  };

  const sortedTeachers = [...data.teachers].sort((a, b) => {
    if (viewMode === 'ranking') {
      if (a.effectivenessRating === 'excellent' && b.effectivenessRating !== 'excellent') return -1;
      if (a.effectivenessRating !== 'excellent' && b.effectivenessRating === 'excellent') return 1;
      return b.averageScore - a.averageScore;
    }
    return b.improvementRate - a.improvementRate;
  });

  const selectedTeacherData = selectedTeacher 
    ? data.teachers.find(t => t.id === selectedTeacher) 
    : null;

  // If no real teacher data, show empty state
  if (!data.teachers || data.teachers.length === 0) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card variant="elevated">
            <div className="p-4 text-center">
              <div className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
                <UserGroupIcon className="w-6 h-6" />
                0
              </div>
              <div className="text-sm text-text-secondary">Teachers</div>
            </div>
          </Card>
          <Card variant="elevated">
            <div className="p-4 text-center">
              <div className="text-3xl font-bold text-success flex items-center justify-center gap-2">
                <StarIcon className="w-6 h-6" />
                N/A
              </div>
              <div className="text-sm text-text-secondary">Top Teacher</div>
            </div>
          </Card>
          <Card variant="elevated">
            <div className="p-4 text-center">
              <div className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
                <ArrowTrendingUpIcon className="w-6 h-6" />
                N/A
              </div>
              <div className="text-sm text-text-secondary">Most Improved</div>
            </div>
          </Card>
        </div>
        <Card variant="elevated" className="p-12 text-center">
          <div className="text-4xl mb-3">👩‍🏫</div>
          <p className="text-text-secondary">No teacher data available. Run processing to generate analytics.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
              <UserGroupIcon className="w-6 h-6" />
              {data.teachers.length}
            </div>
            <div className="text-sm text-text-secondary">Teachers</div>
          </div>
        </Card>
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-success flex items-center justify-center gap-2">
              <StarIcon className="w-6 h-6" />
              {data.bestTeacher || 'N/A'}
            </div>
            <div className="text-sm text-text-secondary">Top Teacher</div>
          </div>
        </Card>
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
              <ArrowTrendingUpIcon className="w-6 h-6" />
              {data.mostImprovedTeacher || 'N/A'}
            </div>
            <div className="text-sm text-text-secondary">Most Improved</div>
          </div>
        </Card>
      </div>

      {/* View Mode Toggle */}
      <div className="flex gap-2 justify-end">
        <Button
          size="sm"
          variant={viewMode === 'ranking' ? 'primary' : 'secondary'}
          onClick={() => setViewMode('ranking')}
        >
          <ChartBarIcon className="w-4 h-4 mr-1" />
          By Effectiveness
        </Button>
        <Button
          size="sm"
          variant={viewMode === 'improvement' ? 'primary' : 'secondary'}
          onClick={() => setViewMode('improvement')}
        >
          <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
          By Improvement
        </Button>
      </div>

      {/* Teacher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedTeachers.map((teacher, idx) => (
          <motion.div
            key={teacher.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card 
              variant="elevated" 
              hoverable
              className="cursor-pointer"
              onClick={() => setSelectedTeacher(teacher.id)}
            >
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <Avatar fallback={teacher.name.charAt(0)} size="lg" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{teacher.name}</h3>
                        <div className="text-sm text-text-secondary">{teacher.subject}</div>
                      </div>
                      <Badge color={getEffectivenessColor(teacher.effectivenessRating)} size="sm">
                        {getEffectivenessLabel(teacher.effectivenessRating)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary">{Math.round(teacher.averageScore)}%</div>
                        <div className="text-xs text-text-secondary">Avg Score</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-success">+{Math.round(teacher.improvementRate)}%</div>
                        <div className="text-xs text-text-secondary">Improvement</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-info flex items-center justify-center gap-1">
                          <UserGroupIcon className="w-3 h-3" />
                          {teacher.studentsCount || 0}
                        </div>
                        <div className="text-xs text-text-secondary">Students</div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="text-xs text-text-secondary flex items-center gap-1">
                        <AcademicCapIcon className="w-3 h-3" />
                        Best class: <span className="font-medium">{teacher.topPerformingClass || 'N/A'}</span>
                      </div>
                      <div className="text-xs text-text-secondary mt-1 flex items-center gap-1">
                        <ArrowTrendingUpIcon className="w-3 h-3 text-success" />
                        Risk reduction: <span className="text-success">-{Math.round(teacher.riskReductionRate)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Teacher Detail Modal */}
      {selectedTeacherData && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedTeacher(null)}
        >
          <div 
            className="bg-surface-1 rounded-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-surface-1 p-5 border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar fallback={selectedTeacherData.name.charAt(0)} size="lg" />
                  <div>
                    <h3 className="text-xl font-bold">{selectedTeacherData.name}</h3>
                    <div className="text-text-secondary">{selectedTeacherData.subject}</div>
                  </div>
                </div>
                <button onClick={() => setSelectedTeacher(null)} className="text-text-secondary">✕</button>
              </div>
            </div>
            
            <div className="p-5 space-y-5">
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{Math.round(selectedTeacherData.averageScore)}%</div>
                  <div className="text-xs text-text-secondary">Student Average</div>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-success">+{Math.round(selectedTeacherData.improvementRate)}%</div>
                  <div className="text-xs text-text-secondary">Improvement Rate</div>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-info flex items-center justify-center gap-1">
                    <UserGroupIcon className="w-5 h-5" />
                    {selectedTeacherData.classesTaught || 0}
                  </div>
                  <div className="text-xs text-text-secondary">Classes Taught</div>
                </div>
              </div>

              {/* Risk Reduction */}
              <div className="p-4 bg-success/5 rounded-lg">
                <div className="font-semibold mb-2 flex items-center gap-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-success" />
                  Risk Reduction Impact
                </div>
                <div className="text-3xl font-bold text-success">{Math.round(selectedTeacherData.riskReductionRate)}%</div>
                <div className="text-sm text-text-secondary mt-1">Average reduction in student risk</div>
                <div className="mt-3">
                  <ProgressBar value={selectedTeacherData.riskReductionRate} max={100} color="success" height="sm" className="" />
                </div>
              </div>

              {/* Performance Trend */}
              {selectedTeacherData.trends && selectedTeacherData.trends.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <ChartBarIcon className="w-4 h-4 text-primary" />
                    Performance Trend
                  </h4>
                  <div className="h-20 bg-surface-1 rounded-lg flex items-end gap-1 p-2">
                    {selectedTeacherData.trends.map((score, idx) => (
                      <div
                        key={idx}
                        className="flex-1 rounded-t"
                        style={{ 
                          height: `${Math.min(100, Math.max(0, score))}%`, 
                          backgroundColor: score > 75 ? '#10b981' : score > 60 ? '#f59e0b' : '#ef4444' 
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={() => onTeacherClick(selectedTeacherData.id)}
                variant="primary"
                fullWidth
              >
                View Full Teacher Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};