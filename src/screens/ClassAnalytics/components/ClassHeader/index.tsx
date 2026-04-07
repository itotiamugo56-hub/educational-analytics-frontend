import { motion } from 'framer-motion';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { Button } from '../../../../components/ui/primitives/Button';
import MetricCard from '../../../../components/ui/primitives/MetricCard';
import { 
  AcademicCapIcon,
  UsersIcon,
  ChartBarIcon,
  CalendarIcon,
  ShareIcon
} from '@heroicons/react/24/outline';

interface ClassHeaderProps {
  classData: {
    id: string;
    name: string;
    teacher: string;
    studentCount: number;
    grade?: string;
    schedule?: string;
  };
  overallHealth: {
    status: 'healthy' | 'at-risk' | 'critical';
    message: string;
  };
  metrics?: {
    averageScore: number;
    passRate: number;
    improvementTrend: number;
  };
  onExport: () => void;
  onShare?: () => void;
}

export const ClassHeader = ({ classData, overallHealth, metrics, onExport, onShare }: ClassHeaderProps) => {
  const getHealthColor = () => {
    if (overallHealth.status === 'healthy') return 'success';
    if (overallHealth.status === 'at-risk') return 'warning';
    return 'danger';
  };

  const getHealthIcon = () => {
    if (overallHealth.status === 'healthy') return '✅';
    if (overallHealth.status === 'at-risk') return '⚠️';
    return '🔴';
  };

  const getHealthLabel = () => {
    if (overallHealth.status === 'healthy') return 'Thriving';
    if (overallHealth.status === 'at-risk') return 'Needs Attention';
    return 'Critical';
  };

  const getGradeLetter = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  const formatScore = (score: number) => `${Math.round(score)}%`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl bg-linear-to-r from-surface-1 to-surface-2"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-3xl" />
      
      <div className="relative p-6">
        {/* Top Row: Class Identity */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-primary to-secondary flex items-center justify-center">
              <AcademicCapIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Typography variant="h2" className="font-bold">
                  {classData.name}
                </Typography>
                <Badge color={getHealthColor()} size="md">
                  {getHealthIcon()} {getHealthLabel()}
                </Badge>
              </div>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <div className="flex items-center gap-1">
                  <UsersIcon className="w-4 h-4 text-text-secondary" />
                  <Typography variant="caption" className="text-text-secondary">
                    {classData.studentCount} students
                  </Typography>
                </div>
                <div className="flex items-center gap-1">
                  <AcademicCapIcon className="w-4 h-4 text-text-secondary" />
                  <Typography variant="caption" className="text-text-secondary">
                    Teacher: {classData.teacher}
                  </Typography>
                </div>
                {classData.grade && (
                  <div className="flex items-center gap-1">
                    <ChartBarIcon className="w-4 h-4 text-text-secondary" />
                    <Typography variant="caption" className="text-text-secondary">
                      Grade {classData.grade}
                    </Typography>
                  </div>
                )}
                {classData.schedule && (
                  <div className="flex items-center gap-1">
                    <CalendarIcon className="w-4 h-4 text-text-secondary" />
                    <Typography variant="caption" className="text-text-secondary">
                      {classData.schedule}
                    </Typography>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Quick Stats */}
          <div className="flex gap-4">
            <MetricCard
              title="Class Average"
              value={metrics ? formatScore(metrics.averageScore) : 'N/A'}
              subtitle={`Grade ${metrics ? getGradeLetter(metrics.averageScore) : 'N/A'}`}
              trend={metrics ? { value: metrics.improvementTrend, isPositive: metrics.improvementTrend > 0 } : undefined}
            />
            <MetricCard
              title="Passing Rate"
              value={metrics ? `${Math.round(metrics.passRate)}%` : 'N/A'}
              subtitle={`${metrics ? Math.round(metrics.passRate) : 0}% of students`}
            />
            <MetricCard
              title="Improvement"
              value={metrics ? `${Math.round(Math.abs(metrics.improvementTrend))}%` : 'N/A'}
              subtitle="vs last month"
              trend={metrics ? { value: metrics.improvementTrend, isPositive: metrics.improvementTrend > 0 } : undefined}
            />
            
            {/* Share Button */}
            <button
              onClick={onShare}
              className="self-center p-3 hover:bg-surface-2 rounded-full transition-colors"
              title="Share class profile"
            >
              <ShareIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Health Message */}
        <div className={`mt-4 p-3 rounded-lg bg-${getHealthColor()}/10 border border-${getHealthColor()}/20`}>
          <div className="flex items-start gap-2">
            <span className="text-lg">{getHealthIcon()}</span>
            <div>
              <div className="font-medium">Class Health Status</div>
              <div className="text-sm text-text-secondary">{overallHealth.message}</div>
            </div>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-surface-1 rounded-lg">
            <div className="text-xs text-text-secondary">Class ID</div>
            <div className="font-mono text-sm mt-1">{classData.id}</div>
          </div>
          <div className="p-3 bg-surface-1 rounded-lg">
            <div className="text-xs text-text-secondary">Enrollment</div>
            <div className="text-lg font-bold mt-1">{classData.studentCount}</div>
          </div>
          <div className="p-3 bg-surface-1 rounded-lg">
            <div className="text-xs text-text-secondary">Teacher Since</div>
            <div className="text-sm mt-1">August 2024</div>
          </div>
          <div className="p-3 bg-surface-1 rounded-lg">
            <div className="text-xs text-text-secondary">Last Updated</div>
            <div className="text-sm mt-1">Today</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};