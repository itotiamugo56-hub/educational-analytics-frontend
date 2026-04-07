import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

interface Alert {
  id?: string;
  alert_id?: string;
  type: 'risk' | 'excellence' | 'anomaly';
  severity: 'high' | 'medium' | 'low';
  message: string;
  recommendation: string;
  resolved: boolean;
  created_at: string;
  resolved_at?: string;
  resolution_note?: string;
}

interface AlertTimelineProps {
  alerts: Alert[];
  onResolve: (alertId: string, note: string) => void;
}

export const AlertTimeline = ({ alerts, onResolve }: AlertTimelineProps) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('active');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  // Helper to get alert ID safely
  const getAlertId = (alert: Alert): string => {
    return alert.alert_id || alert.id || '';
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'active') return !alert.resolved;
    if (filter === 'resolved') return alert.resolved;
    return true;
  });

  const getSeverityIcon = (severity: string) => {
    if (severity === 'high') return '🔴';
    if (severity === 'medium') return '🟡';
    return '🟢';
  };

  const getTypeLabel = (type: string) => {
    if (type === 'risk') return '⚠️ At Risk';
    if (type === 'excellence') return '🌟 Excellence';
    return '📊 Anomaly';
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / 3600000);
    
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  const filterButtons = [
    { id: 'active', label: 'Active', count: alerts.filter(a => !a.resolved).length },
    { id: 'resolved', label: 'Resolved', count: alerts.filter(a => a.resolved).length },
    { id: 'all', label: 'All', count: alerts.length }
  ];

  const handleResolveClick = (alertId: string) => {
    // Validate alertId is not empty or 'undefined'
    if (!alertId || alertId === 'undefined' || alertId === 'null') {
      console.error('Invalid alert ID:', alertId);
      return;
    }
    
    // Only set if not already resolving a different alert
    if (resolvingId === null || resolvingId === alertId) {
      setResolvingId(alertId);
      setResolutionNote('');
    }
  };

  const handleConfirmResolve = (alertId: string) => {
    // Validate before calling onResolve
    if (!alertId || alertId === 'undefined' || alertId === 'null') {
      console.error('Cannot resolve: Invalid alert ID');
      return;
    }
    onResolve(alertId, resolutionNote);
    setResolvingId(null);
    setResolutionNote('');
  };

  const handleCancelResolve = () => {
    setResolvingId(null);
    setResolutionNote('');
  };

  // Validate all alerts have valid IDs
  const validAlerts = filteredAlerts.filter(alert => {
    const alertId = getAlertId(alert);
    if (!alertId || alertId === 'undefined') {
      console.warn('Alert missing valid ID:', alert);
      return false;
    }
    return true;
  });

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold">Alerts & Notes</h3>
          <p className="text-sm text-text-secondary mt-1">
            Important events that need attention
          </p>
        </div>
        
        <div className="flex gap-1 bg-surface-1 rounded-lg p-1">
          {filterButtons.map(btn => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id as typeof filter)}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                filter === btn.id ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              {btn.label} ({btn.count})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {validAlerts.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-center py-12 text-text-secondary"
            >
              <CheckCircleIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No alerts to show</p>
            </motion.div>
          ) : (
            validAlerts.map((alert) => {
              const alertId = getAlertId(alert);
              return (
                <motion.div
                  key={alertId}
                  layoutId={alertId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.2 }}
                  className={`p-4 rounded-lg border ${
                    alert.resolved ? 'bg-surface-1 border-border' : 'bg-surface-1 border-l-4 border-l-danger'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{getSeverityIcon(alert.severity)}</span>
                        <Badge color={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'success'}>
                          {getTypeLabel(alert.type)}
                        </Badge>
                        <span className="text-xs text-text-secondary flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          {formatDate(alert.created_at)}
                        </span>
                      </div>
                      
                      <p className="font-medium mb-1">{alert.message}</p>
                      <p className="text-sm text-text-secondary">{alert.recommendation}</p>
                      
                      {alert.resolved && alert.resolution_note && (
                        <div className="mt-3 p-2 bg-success/5 rounded text-sm">
                          <span className="text-success">✓ Resolved:</span> {alert.resolution_note}
                        </div>
                      )}
                    </div>

                    {!alert.resolved && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleResolveClick(alertId)}
                      >
                        Resolve
                      </Button>
                    )}
                  </div>

                  {resolvingId === alertId && (
                    <motion.div
                      key={`resolution-${alertId}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-3 pt-3 border-t border-border overflow-hidden"
                    >
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Resolution Note
                          </label>
                          <textarea
                            className="w-full px-3 py-2 border border-border rounded-lg bg-surface-1 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                            rows={2}
                            placeholder="Add a note about how this was resolved (optional)"
                            value={resolutionNote}
                            onChange={(e) => setResolutionNote(e.target.value)}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleConfirmResolve(alertId)}
                          >
                            Confirm Resolution
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelResolve}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};