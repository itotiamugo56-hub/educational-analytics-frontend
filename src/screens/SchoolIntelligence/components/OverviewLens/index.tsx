//src\screens\SchoolIntelligence\components\OverviewLens\index.tsx

import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Button } from '../../../../components/ui/primitives/Button';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  AcademicCapIcon,
  UserGroupIcon,
  ChartBarIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';

interface OverviewLensProps {
  data: any;
  subjectData: any;
  teacherData: any;
  segmentData: any;
}

export const OverviewLens = ({ data, subjectData, teacherData, segmentData }: OverviewLensProps) => {
  const getHealthColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getHealthMessage = () => {
    if (data.schoolHealth >= 85) return 'Outstanding! Your school is thriving across all areas.';
    if (data.schoolHealth >= 70) return 'Good progress. Some areas need attention.';
    if (data.schoolHealth >= 55) return 'Moderate. Focus on improvement areas.';
    return 'Critical. Immediate intervention needed.';
  };

  return (
    <div className="space-y-6">
      {/* School Health Gauge */}
      <Card variant="elevated" className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="relative p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">School Health</h2>
              <p className="text-text-secondary">{getHealthMessage()}</p>
            </div>
            <Badge color={getHealthColor(data.schoolHealth)} size="md">
              {data.schoolHealth >= 80 ? 'Excellent' : data.schoolHealth >= 60 ? 'Good' : 'Needs Attention'}
            </Badge>
          </div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex-1 w-full md:w-auto">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-text-secondary">Overall Performance</span>
                <span className="text-sm font-mono font-bold text-primary">{data.schoolHealth}%</span>
              </div>
              <ProgressBar 
                value={data.schoolHealth}
                max={100}
                color={getHealthColor(data.schoolHealth)}
                height="sm" className={''}              />
            </div>
            <div className="flex gap-6 shrink-0">
              <div className="text-center">
                <div className="text-2xl font-bold text-success">{data.improvingRate}%</div>
                <div className="text-xs text-text-secondary">Improving</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-warning">{data.steadyRate}%</div>
                <div className="text-xs text-text-secondary">Steady</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-danger">{data.decliningRate}%</div>
                <div className="text-xs text-text-secondary">Declining</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="elevated" hoverable>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <AcademicCapIcon className="w-5 h-5 text-primary" />
              <ArrowTrendingUpIcon className="w-4 h-4 text-success" />
            </div>
            <div className="text-2xl font-bold text-primary">{data.averageScore}%</div>
            <div className="text-sm text-text-secondary">School Average</div>
            <div className="text-xs text-success mt-1">↑ {data.improvementTrend}% vs last term</div>
          </div>
        </Card>

        <Card variant="elevated" hoverable>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <UserGroupIcon className="w-5 h-5 text-warning" />
              <ExclamationTriangleIcon className="w-4 h-4 text-danger" />
            </div>
            <div className="text-2xl font-bold text-danger">{data.atRiskCount}</div>
            <div className="text-sm text-text-secondary">At-Risk Students</div>
            <div className="text-xs text-danger mt-1">{data.atRiskPercentage}% of all students</div>
          </div>
        </Card>

        <Card variant="elevated" hoverable>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <TrophyIcon className="w-5 h-5 text-success" />
              <ArrowTrendingUpIcon className="w-4 h-4 text-success" />
            </div>
            <div className="text-2xl font-bold text-success">{data.excellenceCount}</div>
            <div className="text-sm text-text-secondary">Star Performers</div>
            <div className="text-xs text-success mt-1">Above 85% average</div>
          </div>
        </Card>

        <Card variant="elevated" hoverable>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <ChartBarIcon className="w-5 h-5 text-info" />
            </div>
            <div className="text-2xl font-bold text-info">{data.activeAlerts}</div>
            <div className="text-sm text-text-secondary">Active Alerts</div>
            <div className="text-xs text-warning mt-1">{data.highSeverityAlerts} high priority</div>
          </div>
        </Card>
      </div>

      {/* Top and Bottom Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated">
          <div className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <ArrowTrendingUpIcon className="w-5 h-5 text-success" />
              Top Performing Classes
            </h3>
            <div className="space-y-3">
              {data.topClasses?.slice(0, 5).map((cls: any, idx: number) => (
                <div key={cls.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-text-secondary w-6">{idx + 1}.</span>
                    <span className="font-medium">{cls.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-bold text-primary">{cls.averageScore}%</span>
                    <Badge color="success" size="sm">↑ {cls.trend}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card variant="elevated">
          <div className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <ArrowTrendingDownIcon className="w-5 h-5 text-danger" />
              Needs Attention
            </h3>
            <div className="space-y-3">
              {data.bottomClasses?.slice(0, 5).map((cls: any, idx: number) => (
                <div key={cls.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-text-secondary w-6">{idx + 1}.</span>
                    <span className="font-medium">{cls.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-bold text-danger">{cls.averageScore}%</span>
                    <Badge color="danger" size="sm">{cls.trend > 0 ? `↑ ${cls.trend}%` : `↓ ${Math.abs(cls.trend)}%`}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card variant="elevated" className="bg-linear-to-r from-primary/5 to-secondary/5">
        <div className="p-5">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="sm">📧 Message All Teachers</Button>
            <Button variant="secondary" size="sm">📊 Schedule Staff Meeting</Button>
            <Button variant="secondary" size="sm">🎯 Review Intervention Plans</Button>
            <Button variant="ghost" size="sm">📈 View Full Report</Button>
          </div>
        </div>
      </Card>
    </div>
  );
};