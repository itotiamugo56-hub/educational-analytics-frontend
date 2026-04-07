import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { 
  AcademicCapIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

interface SubjectLensProps {
  data: {
    subjects: Array<{
      id: string;
      name: string;
      averageScore: number;
      trend: number;
      atRiskCount: number;
      excellenceCount: number;
      classPerformance: Array<{ className: string; score: number }>;
      insights: string[];
    }>;
    schoolAverage: number;
    bestSubject: string;
    worstSubject: string;
  };
  onSubjectClick: (subjectId: string) => void;
}

export const SubjectLens = ({ data, onSubjectClick }: SubjectLensProps) => {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'score' | 'trend' | 'risk'>('score');

  // Safety check: ensure subjects exists and is an array
  const subjectsArray = Array.isArray(data?.subjects) ? data.subjects : [];
  const schoolAverage = data?.schoolAverage || 0;
  const bestSubject = data?.bestSubject || '';
  const worstSubject = data?.worstSubject || '';

  const sortedSubjects = [...subjectsArray].sort((a, b) => {
    if (sortBy === 'score') return b.averageScore - a.averageScore;
    if (sortBy === 'trend') return b.trend - a.trend;
    return b.atRiskCount - a.atRiskCount;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 65) return 'warning';
    return 'danger';
  };

  const selectedSubjectData = selectedSubject 
    ? subjectsArray.find(s => s.id === selectedSubject) 
    : null;

  // If no subjects data, show empty state
  if (subjectsArray.length === 0) {
    return (
      <Card variant="elevated" className="p-12 text-center">
        <div className="text-4xl mb-3">📚</div>
        <h3 className="text-lg font-semibold mb-2">No subject data available</h3>
        <p className="text-text-secondary">Seed your school data first to see subject performance.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-primary">{schoolAverage}%</div>
            <div className="text-sm text-text-secondary">School Average</div>
          </div>
        </Card>
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-success">{bestSubject}</div>
            <div className="text-sm text-text-secondary">Strongest Subject</div>
          </div>
        </Card>
        <Card variant="elevated">
          <div className="p-4 text-center">
            <div className="text-3xl font-bold text-danger">{worstSubject}</div>
            <div className="text-sm text-text-secondary">Needs Improvement</div>
          </div>
        </Card>
      </div>

      {/* Sort Controls */}
      <div className="flex gap-2 justify-end">
        <Tooltip content="Sort by average score">
          <button
            onClick={() => setSortBy('score')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              sortBy === 'score' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            By Score
          </button>
        </Tooltip>
        <Tooltip content="Sort by improvement trend">
          <button
            onClick={() => setSortBy('trend')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              sortBy === 'trend' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            By Trend
          </button>
        </Tooltip>
        <Tooltip content="Sort by number of at-risk students">
          <button
            onClick={() => setSortBy('risk')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              sortBy === 'risk' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            By At-Risk Students
          </button>
        </Tooltip>
      </div>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedSubjects.map((subject, idx) => (
          <motion.div
            key={subject.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card 
              variant="elevated" 
              hoverable
              className="cursor-pointer"
              onClick={() => setSelectedSubject(subject.id)}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold">{subject.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge color={getScoreColor(subject.averageScore)} size="sm">
                        {subject.averageScore >= 80 ? 'Strong' : subject.averageScore >= 65 ? 'Developing' : 'Needs Work'}
                      </Badge>
                      {subject.trend > 0 ? (
                        <Tooltip content={`Improving by ${subject.trend}%`}>
                          <Badge color="success" size="sm">
                            <ArrowTrendingUpIcon className="w-3 h-3 inline mr-1" />
                            +{subject.trend}%
                          </Badge>
                        </Tooltip>
                      ) : subject.trend < 0 ? (
                        <Tooltip content={`Declining by ${Math.abs(subject.trend)}%`}>
                          <Badge color="danger" size="sm">
                            <ArrowTrendingDownIcon className="w-3 h-3 inline mr-1" />
                            {subject.trend}%
                          </Badge>
                        </Tooltip>
                      ) : (
                        <Badge color="neutral" size="sm">→ Stable</Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-primary">{subject.averageScore}%</div>
                </div>

                <div className="mb-3">
                  <ProgressBar value={subject.averageScore} max={100} color={getScoreColor(subject.averageScore)} height="sm" />
                </div>

                <div className="flex justify-between text-sm">
                  <Tooltip content={`${subject.atRiskCount} students at risk in ${subject.name}`}>
                    <div className="flex items-center gap-1 cursor-help">
                      <ExclamationTriangleIcon className="w-4 h-4 text-danger" />
                      <span>{subject.atRiskCount} at risk</span>
                    </div>
                  </Tooltip>
                  <Tooltip content={`${subject.excellenceCount} star performers in ${subject.name}`}>
                    <div className="flex items-center gap-1 cursor-help">
                      <AcademicCapIcon className="w-4 h-4 text-success" />
                      <span>{subject.excellenceCount} stars</span>
                    </div>
                  </Tooltip>
                </div>

                {/* Top performing class preview */}
                {subject.classPerformance && subject.classPerformance.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="text-xs text-text-secondary flex items-center gap-1">
                      <ChartBarIcon className="w-3 h-3" />
                      Best performing class:
                    </div>
                    <div className="text-sm font-medium">
                      {subject.classPerformance[0].className} ({subject.classPerformance[0].score}%)
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Subject Detail Modal */}
      {selectedSubjectData && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedSubject(null)}
        >
          <div 
            className="bg-surface-1 rounded-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-surface-1 p-5 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">{selectedSubjectData.name}</h3>
                <button onClick={() => setSelectedSubject(null)} className="text-text-secondary">✕</button>
              </div>
            </div>
            
            <div className="p-5 space-y-5">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{selectedSubjectData.averageScore}%</div>
                  <div className="text-xs text-text-secondary">Average Score</div>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-success">{selectedSubjectData.excellenceCount}</div>
                  <div className="text-xs text-text-secondary">Star Performers</div>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <div className="text-2xl font-bold text-danger">{selectedSubjectData.atRiskCount}</div>
                  <div className="text-xs text-text-secondary">At Risk</div>
                </div>
              </div>

              {/* Class Performance Table */}
              {selectedSubjectData.classPerformance && selectedSubjectData.classPerformance.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <ChartBarIcon className="w-4 h-4 text-primary" />
                    Performance by Class
                  </h4>
                  <div className="space-y-2">
                    {selectedSubjectData.classPerformance.map((cls, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-surface-1 rounded-lg">
                        <span>{cls.className}</span>
                        <div className="flex items-center gap-3">
                          <div className="w-32">
                            <ProgressBar value={cls.score} max={100} height="sm" />
                          </div>
                          <span className="font-mono w-12 text-right">{cls.score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Insights */}
              {selectedSubjectData.insights && selectedSubjectData.insights.length > 0 && (
                <div className="p-4 bg-primary/5 rounded-lg">
                  <div className="font-semibold mb-2">💡 Key Insights</div>
                  <ul className="space-y-1 text-sm">
                    {selectedSubjectData.insights.map((insight, idx) => (
                      <li key={idx}>• {insight}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => onSubjectClick(selectedSubjectData.id)}
                className="w-full px-4 py-2 bg-primary text-white rounded-lg"
              >
                View Full Subject Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};