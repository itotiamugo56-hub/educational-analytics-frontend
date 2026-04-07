import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, ExclamationTriangleIcon, StarIcon } from '@heroicons/react/24/outline';

interface QuickInsightsProps {
  riskCount: number;
  excellenceCount: number;
  classHealth: {
    healthy: number;
    atRisk: number;
    critical: number;
  };
}

export const QuickInsightsGrid = ({ riskCount, excellenceCount, classHealth }: QuickInsightsProps) => {
  const getRiskBadgeColor = (): 'danger' | 'warning' | 'success' => {
    if (riskCount > 10) return 'danger';
    if (riskCount > 5) return 'warning';
    return 'success';
  };

  const getHealthBadgeColor = (): 'warning' | 'success' => {
    return classHealth.critical > 0 ? 'warning' : 'success';
  };

  const insights = [
    {
      title: 'Students Needing Help',
      value: riskCount,
      icon: ExclamationTriangleIcon,
      color: riskCount > 10 ? 'danger' : riskCount > 5 ? 'warning' : 'success',
      badgeColor: getRiskBadgeColor(),
      trend: riskCount > 10 ? 'up' : 'down',
      description: riskCount === 0 ? 'All students on track!' : `${riskCount} students below expectations`,
    },
    {
      title: 'Star Performers',
      value: excellenceCount,
      icon: StarIcon,
      color: 'primary',
      badgeColor: 'primary' as const,
      trend: 'up',
      description: `${excellenceCount} students exceeding goals`,
    },
    {
      title: 'Class Health',
      value: `${Math.round((classHealth.healthy / (classHealth.healthy + classHealth.atRisk + classHealth.critical)) * 100)}%`,
      icon: ArrowTrendingUpIcon,
      color: classHealth.critical > 0 ? 'warning' : 'success',
      badgeColor: getHealthBadgeColor(),
      trend: classHealth.critical > 0 ? 'down' : 'up',
      description: `${classHealth.critical} classes need attention`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {insights.map((insight, idx) => (
        <motion.div
          key={insight.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
        >
          <Card variant="elevated" hoverable className="relative overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Typography variant="caption" className="text-text-secondary">
                      {insight.title}
                    </Typography>
                    <Badge color={insight.badgeColor} size="sm">
                      {insight.trend === 'up' ? '↑ Trending' : '↓ Needs Attention'}
                    </Badge>
                  </div>
                  <Typography variant="h2" className="font-bold">
                    {insight.value}
                  </Typography>
                </div>
                <div className={`p-3 rounded-full bg-${insight.color}/10`}>
                  <insight.icon className={`w-6 h-6 text-${insight.color}`} />
                </div>
              </div>
              
              <div className="mt-4 flex items-center gap-2">
                {insight.trend === 'up' ? (
                  <ArrowTrendingUpIcon className="w-4 h-4 text-success" />
                ) : (
                  <ArrowTrendingDownIcon className="w-4 h-4 text-danger" />
                )}
                <Typography variant="caption" className="text-text-secondary">
                  {insight.description}
                </Typography>
              </div>
            </div>
            
            {/* Decorative gradient bar */}
            <div className={`absolute bottom-0 left-0 h-1 bg-${insight.color}`} style={{ width: '100%' }} />
          </Card>
        </motion.div>
      ))}
    </div>
  );
};