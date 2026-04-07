import { motion } from 'framer-motion';
import { MetricCard } from '../../dashboard/cards/MetricCard';
import { AlertCard } from '../../dashboard/cards/AlertCard';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, UsersIcon, AcademicCapIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface AwarenessZoneProps {
  metrics: Array<{
    id: string;
    title: string;
    value: number | string;
    trend?: number;
    unit?: string;
    color?: 'primary' | 'success' | 'warning' | 'danger';
    icon?: React.ReactNode;
  }>;
  alerts: Array<{
    id: string;
    severity: 'critical' | 'warning' | 'info';
    message: string;
    action?: () => void;
  }>;
  role: string;
}

// Helper to get icon based on metric type
const getMetricIcon = (metricId: string, trend?: number) => {
  if (metricId.includes('attendance') || metricId.includes('students')) {
    return <UsersIcon className="w-5 h-5" />;
  }
  if (metricId.includes('score') || metricId.includes('average') || metricId.includes('health')) {
    if (trend && trend > 0) {
      return <ArrowTrendingUpIcon className="w-5 h-5" />;
    }
    if (trend && trend < 0) {
      return <ArrowTrendingDownIcon className="w-5 h-5" />;
    }
    return <AcademicCapIcon className="w-5 h-5" />;
  }
  if (metricId.includes('alert') || metricId.includes('risk')) {
    return <ExclamationTriangleIcon className="w-5 h-5" />;
  }
  return <AcademicCapIcon className="w-5 h-5" />;
};

export const AwarenessZone = ({ metrics, alerts, role }: AwarenessZoneProps) => {
  // Filter metrics based on role
  const roleMetrics = getRoleMetrics(metrics, role);
  
  // Add icons to metrics based on their type
  const metricsWithIcons = roleMetrics.map(metric => ({
    ...metric,
    icon: metric.icon || getMetricIcon(metric.id, metric.trend)
  }));
  
  // Get critical alerts only for top row
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').slice(0, 2);
  const otherAlerts = alerts.filter(a => a.severity !== 'critical');

  return (
    <div className="space-y-4 mb-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricsWithIcons.map((metric, idx) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <MetricCard
              title={metric.title}
              value={metric.value}
              trend={metric.trend}
              unit={metric.unit}
              color={metric.color}
              icon={metric.icon}
              onClick={() => console.log(`Clicked ${metric.id}`)}
            />
          </motion.div>
        ))}
      </div>

      {/* Critical Alerts Row */}
      {criticalAlerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {criticalAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              id={alert.id}
              severity={alert.severity}
              message={alert.message}
              action={alert.action}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Helper to get role-appropriate metrics
const getRoleMetrics = (metrics: any[], role: string) => {
  const roleMetricIds: Record<string, string[]> = {
    parent: ['child_score', 'child_attendance', 'child_rank', 'child_alerts'],
    teacher: ['class_average', 'at_risk_count', 'excellence_count', 'attendance_rate'],
    headteacher: ['school_health', 'total_students', 'alert_count', 'teacher_effectiveness'],
    admin: ['system_health', 'active_users', 'api_calls', 'storage_used'],
  };
  
  const allowedIds = roleMetricIds[role] || roleMetricIds.headteacher;
  return metrics.filter(m => allowedIds.includes(m.id));
};