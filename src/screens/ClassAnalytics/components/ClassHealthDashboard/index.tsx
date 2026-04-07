import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import MetricCard from '../../../../components/ui/primitives/MetricCard';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { 
  AcademicCapIcon, 
  UsersIcon, 
  ChartBarIcon,
  TrophyIcon,
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';

interface ClassHealthDashboardProps {
  metrics: {
    averageScore: number;
    passRate: number;
    excellenceRate: number;
    atRiskCount: number;
    totalStudents: number;
    improvementTrend: number;
    consistencyScore: number; // How consistent are scores across students
  };
  comparison: {
    vsSchoolAverage: number;
    vsSameGrade: number;
    ranking: string;
  };
  showAdvanced: boolean;
}

export const ClassHealthDashboard = ({ metrics, comparison, showAdvanced }: ClassHealthDashboardProps) => {
  const getHealthColor = (value: number) => {
    if (value >= 80) return 'success';
    if (value >= 60) return 'warning';
    return 'danger';
  };

  const getHealthMessage = () => {
    if (metrics.averageScore >= 80) return 'This class is thriving! 🎉';
    if (metrics.averageScore >= 70) return 'Solid progress, keep going! 📈';
    if (metrics.averageScore >= 60) return 'Room for improvement 💪';
    return 'Needs immediate attention ⚠️';
  };

  return (
    <div className="space-y-6">
      {/* Health Summary Card */}
      <Card variant="elevated" className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-br from-primary/5 to-secondary/5 rounded-full blur-3xl" />
        <div className="relative p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold">Class Health Snapshot</h3>
              <p className="text-text-secondary mt-1">{getHealthMessage()}</p>
            </div>
            <Badge color={getHealthColor(metrics.averageScore)} size="md">
              {comparison.ranking}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <MetricCard
              title="Class Average"
              value={`${metrics.averageScore}%`}
              subtitle="Overall performance"
              icon={<AcademicCapIcon className="w-5 h-5" />}
              trend={{ value: metrics.improvementTrend, isPositive: metrics.improvementTrend > 0 }}
            />
            <MetricCard
              title="Passing Rate"
              value={`${metrics.passRate}%`}
              icon={<UsersIcon className="w-5 h-5" />}
              subtitle={`${metrics.totalStudents - metrics.atRiskCount} of ${metrics.totalStudents} students`}
            />
            <MetricCard
              title="Top Performers"
              value={`${metrics.excellenceRate}%`}
              icon={<TrophyIcon className="w-5 h-5" />}
              subtitle="Scoring above 85%"
            />
            <MetricCard
              title="Needs Support"
              value={metrics.atRiskCount}
              icon={<ExclamationTriangleIcon className="w-5 h-5" />}
              subtitle={`${Math.round((metrics.atRiskCount / metrics.totalStudents) * 100)}% of class`}
              trend={{ value: -5, isPositive: false }}
            />
          </div>

          {/* Consistency Meter */}
          {showAdvanced && (
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Class Consistency</span>
                <span className="text-sm text-text-secondary">
                  {metrics.consistencyScore >= 80 ? 'Very consistent' :
                   metrics.consistencyScore >= 60 ? 'Moderately consistent' : 'Inconsistent'}
                </span>
              </div>
              <ProgressBar 
                value={metrics.consistencyScore} 
                max={100}
                color={getHealthColor(metrics.consistencyScore)}
                height="sm"
              />
              <p className="text-xs text-text-secondary mt-2">
                {metrics.consistencyScore >= 80 ? 'Students perform similarly across subjects' :
                 metrics.consistencyScore >= 60 ? 'Some variation between students' :
                 'Wide variation - different students need different approaches'}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card variant="elevated">
          <div className="p-4">
            <div className="text-sm text-text-secondary mb-1">Compared to School Average</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">
                {comparison.vsSchoolAverage > 0 ? '+' : ''}{comparison.vsSchoolAverage}%
              </span>
              <Badge color={comparison.vsSchoolAverage > 0 ? 'success' : 'danger'} size="sm">
                {comparison.vsSchoolAverage > 0 ? 'Above average' : 'Below average'}
              </Badge>
            </div>
            <div className="mt-2 h-2 bg-surface-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full"
                style={{ width: `${Math.min(100, 50 + comparison.vsSchoolAverage)}%` }}
              />
            </div>
          </div>
        </Card>

        <Card variant="elevated">
          <div className="p-4">
            <div className="text-sm text-text-secondary mb-1">Compared to Same Grade</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">
                {comparison.vsSameGrade > 0 ? '+' : ''}{comparison.vsSameGrade}%
              </span>
              <Badge color={comparison.vsSameGrade > 0 ? 'success' : 'danger'} size="sm">
                {comparison.vsSameGrade > 0 ? 'Above' : 'Below'} grade level
              </Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};