import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { Sparkline } from '../../../../components/ui/primitives/Sparkline';
import { UsersIcon, ArrowTrendingUpIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface ClassCardProps {
  classData: {
    id: string;
    name: string;
    teacher: string;
    studentCount: number;
    averageScore: number;
    trend: number[];
    riskCount: number;
    healthStatus: 'healthy' | 'at-risk' | 'critical';
  };
  onClick: () => void;
}

export const ClassCard = ({ classData, onClick }: ClassCardProps) => {
  const statusColors = {
    healthy: 'success' as const,
    'at-risk': 'warning' as const,
    critical: 'danger' as const,
  };

  const statusLabels = {
    healthy: 'On Track',
    'at-risk': 'Needs Attention',
    critical: 'Critical',
  };

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card variant="elevated" onClick={onClick} className="cursor-pointer">
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <Typography variant="h4" className="font-semibold">
                {classData.name}
              </Typography>
              <Typography variant="caption" className="text-text-secondary">
                {classData.teacher}
              </Typography>
            </div>
            <Badge color={statusColors[classData.healthStatus]}>
              {statusLabels[classData.healthStatus]}
            </Badge>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <UsersIcon className="w-4 h-4 text-text-secondary" />
              <Typography variant="caption">{classData.studentCount} students</Typography>
            </div>
            <div className="flex items-center gap-1">
              <ArrowTrendingUpIcon className="w-4 h-4 text-text-secondary" />
              <Typography variant="caption" className="font-mono">
                {classData.averageScore}%
              </Typography>
            </div>
            {classData.riskCount > 0 && (
              <div className="flex items-center gap-1">
                <ExclamationTriangleIcon className="w-4 h-4 text-danger" />
                <Typography variant="caption" className="text-danger">
                  {classData.riskCount} at risk
                </Typography>
              </div>
            )}
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1">
              <Typography variant="caption">Class Average</Typography>
              <Typography variant="caption">{classData.averageScore}%</Typography>
            </div>
            <ProgressBar
              value={classData.averageScore}
              max={100}
              color={classData.averageScore > 75 ? 'success' : classData.averageScore > 50 ? 'warning' : 'danger'}
              height="sm"
            />
          </div>

          <div className="h-10">
            <Sparkline
              data={classData.trend}
              height={40}
              color={classData.healthStatus === 'healthy' ? '#10b981' : '#f59e0b'}
            />
          </div>
        </div>
      </Card>
    </motion.div>
  );
};