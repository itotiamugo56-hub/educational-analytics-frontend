import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';

interface AlertTickerProps {
  alerts: Array<{
    alert_id: string;
    alert_type: string;
    severity: 'high' | 'medium' | 'low';
    metric_used: string;
    metric_value: number;
    recommendation: string;
    subject_id: string;
    timestamp: number;
    resolved: boolean;
    created_at: string;
  }>;
  students?: Record<string, { student_id: string; full_name?: string }>;
}

export const AlertTicker = ({ alerts, students = {} }: AlertTickerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Format alert message from recommendation
  const formatAlertMessage = (alert: AlertTickerProps['alerts'][0]): string => {
    // Extract student name from recommendation or use subject
    const subjectInfo = alert.subject_id !== 'overall' ? ` in ${alert.subject_id}` : '';
    const metricInfo = `${alert.metric_used}: ${alert.metric_value.toFixed(2)}`;
    
    // Shorten long recommendations for ticker display
    let message = alert.recommendation;
    if (message.length > 80) {
      message = message.substring(0, 77) + '...';
    }
    
    return message;
  };

  // Get student name from ID
  const getStudentName = (studentId: string): string => {
    if (students[studentId]?.full_name) {
      return students[studentId].full_name!;
    }
    // Format student ID for display
    return studentId.replace(/_/g, ' ').toUpperCase();
  };

  // Filter only unresolved alerts
  const unresolvedAlerts = alerts.filter(alert => !alert.resolved);

  if (unresolvedAlerts.length === 0) return null;

  const currentAlert = unresolvedAlerts[currentIndex];

  // Auto-rotate every 5 seconds
  useEffect(() => {
    if (isPaused || unresolvedAlerts.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % unresolvedAlerts.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [unresolvedAlerts.length, isPaused]);

  const severityColors = {
    high: 'bg-danger',
    medium: 'bg-warning',
    low: 'bg-info'
  };

  const severityProgressColors = {
    high: 'bg-danger',
    medium: 'bg-warning',
    low: 'bg-info'
  };

  return (
    <Card 
      variant="elevated" 
      className="bg-linear-to-r from-surface-1 to-surface-2 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative p-4">
        <div className="flex items-center gap-3">
          {/* Severity indicator with pulse animation */}
          <div className={`w-2 h-2 rounded-full animate-pulse ${severityColors[currentAlert.severity]}`} />
          
          {/* Animated message */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentAlert.alert_id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <Typography variant="body" className="font-medium">
                  {getStudentName(currentAlert.alert_id.split('_')[0] + '_' + currentAlert.alert_id.split('_')[1] || currentAlert.alert_id)}
                </Typography>
                <Typography variant="caption" className="text-text-secondary">
                  {formatAlertMessage(currentAlert)}
                </Typography>
                {currentAlert.subject_id !== 'overall' && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-surface-2 text-text-secondary">
                    {currentAlert.subject_id}
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation controls */}
          {unresolvedAlerts.length > 1 && (
            <div className="flex gap-1">
              <button
                onClick={() => setCurrentIndex((prev) => (prev - 1 + unresolvedAlerts.length) % unresolvedAlerts.length)}
                className="p-1 hover:bg-surface-2 rounded transition-colors"
                aria-label="Previous alert"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentIndex((prev) => (prev + 1) % unresolvedAlerts.length)}
                className="p-1 hover:bg-surface-2 rounded transition-colors"
                aria-label="Next alert"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Progress indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-surface-2">
          <motion.div
            className={`h-full ${severityProgressColors[currentAlert.severity]}`}
            initial={{ width: '0%' }}
            animate={{ width: isPaused ? '0%' : '100%' }}
            transition={{ duration: 5, ease: 'linear' }}
            key={currentAlert.alert_id}
          />
        </div>

        {/* Alert counter badge */}
        {unresolvedAlerts.length > 1 && (
          <div className="absolute top-2 right-2 text-xs text-text-secondary">
            {currentIndex + 1} / {unresolvedAlerts.length}
          </div>
        )}
      </div>
    </Card>
  );
};