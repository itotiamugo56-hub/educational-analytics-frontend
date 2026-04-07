import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Button } from '../../../../components/ui/primitives/Button';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { 
  ExclamationTriangleIcon, 
  CheckCircleIcon,
  AcademicCapIcon,
  ChatBubbleLeftIcon 
} from '@heroicons/react/24/outline';

interface Student {
  id: string;
  name: string;
  score: number;
  riskLevel: 'high' | 'medium' | 'low';
  riskProbability: number;
  trend: number;
  needsIntervention: boolean;
}

interface RiskMatrixProps {
  students: Student[];
  quadrants: {
    critical: Student[];
    watch: Student[];
    steady: Student[];
    excellent: Student[];
  };
  onStudentClick: (studentId: string) => void;
  onIntervention: (studentId: string) => void;
}

export const StudentRiskMatrix = ({ students, quadrants, onStudentClick, onIntervention }: RiskMatrixProps) => {
  const [selectedQuadrant, setSelectedQuadrant] = useState<string | null>(null);

  const quadrantsConfig = {
    critical: {
      title: 'Need Immediate Help',
      description: 'Falling behind - action required',
      color: 'danger',
      icon: ExclamationTriangleIcon,
      bgColor: 'bg-danger/5',
      borderColor: 'border-danger',
    },
    watch: {
      title: 'Watch Closely',
      description: 'Slipping but can recover',
      color: 'warning',
      icon: AcademicCapIcon,
      bgColor: 'bg-warning/5',
      borderColor: 'border-warning',
    },
    steady: {
      title: 'On Track',
      description: 'Meeting expectations',
      color: 'neutral',
      icon: CheckCircleIcon,
      bgColor: 'bg-neutral/5',
      borderColor: 'border-neutral',
    },
    excellent: {
      title: 'Star Performers',
      description: 'Exceeding expectations',
      color: 'success',
      icon: TrophyIcon,
      bgColor: 'bg-success/5',
      borderColor: 'border-success',
    },
  };

  const getRiskLabel = (probability: number) => {
    if (probability > 0.7) return 'High risk';
    if (probability > 0.4) return 'Medium risk';
    return 'Low risk';
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="space-y-6">
      {/* Quadrant Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(Object.keys(quadrants) as Array<keyof typeof quadrants>).map((quadrantKey) => {
          const quadrant = quadrants[quadrantKey];
          const config = quadrantsConfig[quadrantKey];
          const Icon = config.icon;
          const isSelected = selectedQuadrant === quadrantKey;

          if (quadrant.length === 0) return null;

          return (
            <motion.div
              key={quadrantKey}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card 
                variant="elevated"
                className={`overflow-hidden cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedQuadrant(isSelected ? null : quadrantKey)}
              >
                {/* Quadrant Header */}
                <div className={`p-4 ${config.bgColor} border-b ${config.borderColor}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className={`w-6 h-6 text-${config.color}`} />
                      <div>
                        <div className="font-semibold">{config.title}</div>
                        <div className="text-sm text-text-secondary">{config.description}</div>
                      </div>
                    </div>
                    <Badge color={config.color as any} size="md">
                      {quadrant.length} student{quadrant.length !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                </div>

                {/* Student List (expanded when selected) */}
                {isSelected && (
                  <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                    {quadrant.map((student, idx) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between p-3 bg-surface-1 rounded-lg hover:bg-surface-2 transition-colors"
                      >
                        <div 
                          className="flex items-center gap-3 flex-1 cursor-pointer"
                          onClick={() => onStudentClick(student.id)}
                        >
                          <Avatar 
                            fallback={student.name.charAt(0)} 
                            size="md"
                          />
                          <div>
                            <div className="font-medium">{student.name}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-sm font-semibold ${getScoreColor(student.score)}`}>
                                {student.score}%
                              </span>
                              <span className="text-xs text-text-secondary">
                                {student.trend > 0 ? `↑ +${student.trend}%` : 
                                 student.trend < 0 ? `↓ ${student.trend}%` : '→ Stable'}
                              </span>
                              {student.riskLevel !== 'low' && (
                                <Badge color="danger" size="sm">
                                  {getRiskLabel(student.riskProbability)}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Tooltip content="Send message">
                            <button className="p-2 hover:bg-surface-2 rounded-lg transition-colors">
                              <ChatBubbleLeftIcon className="w-4 h-4" />
                            </button>
                          </Tooltip>
                          {student.needsIntervention && (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                onIntervention(student.id);
                              }}
                            >
                              Help Student
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Preview when collapsed */}
                {!isSelected && quadrant.length > 0 && (
                  <div className="p-4">
                    <div className="flex -space-x-2">
                      {quadrant.slice(0, 5).map((student) => (
                        <Avatar
                          key={student.id}
                          fallback={student.name.charAt(0)}
                          size="sm"
                          className="ring-2 ring-surface-1"
                        />
                      ))}
                      {quadrant.length > 5 && (
                        <div className="w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center text-xs ring-2 ring-surface-1">
                          +{quadrant.length - 5}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Summary Insights */}
      <Card variant="elevated" className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <AcademicCapIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="font-semibold">Quick Actions</div>
            <div className="text-sm text-text-secondary mt-1">
              {students.filter(s => s.needsIntervention).length} students need immediate attention.
              {quadrants.critical.length > 0 && ` ${quadrants.critical.length} are at critical risk.`}
            </div>
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="primary">
                Message all at-risk students
              </Button>
              <Button size="sm" variant="secondary">
                Schedule group session
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

// Trophy icon component
const TrophyIcon = (props: any) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-8-8v8M4 4h16v4a4 4 0 01-4 4H8a4 4 0 01-4-4V4z" />
  </svg>
);