import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Button } from '../../../../components/ui/primitives/Button';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { 
  ServerIcon,
  ClockIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

interface SystemHealthProps {
  status: {
    services: {
      gateway: { status: 'healthy' | 'degraded' | 'down'; latency: number };
      analytics: { status: 'healthy' | 'degraded' | 'down'; latency: number };
      ingestion: { status: 'healthy' | 'degraded' | 'down'; latency: number };
      processing: { status: 'healthy' | 'degraded' | 'down'; latency: number };
      alert: { status: 'healthy' | 'degraded' | 'down'; latency: number };
    };
    lastProcessing: { timestamp: string; recordsProcessed: number };
    queueSize: number;
    uptime: number;
  };
  onRefresh: () => void;
}

export const SystemHealth = ({ status, onRefresh }: SystemHealthProps) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  const getStatusBadge = (serviceStatus: string) => {
    if (serviceStatus === 'healthy') {
      return <Badge color="success" size="sm">🟢 Healthy</Badge>;
    }
    if (serviceStatus === 'degraded') {
      return <Badge color="warning" size="sm">🟡 Degraded</Badge>;
    }
    return <Badge color="danger" size="sm">🔴 Down</Badge>;
  };

  const getStatusIcon = (serviceStatus: string) => {
    if (serviceStatus === 'healthy') return <CheckCircleIcon className="w-5 h-5 text-success" />;
    if (serviceStatus === 'degraded') return <ExclamationTriangleIcon className="w-5 h-5 text-warning" />;
    return <XCircleIcon className="w-5 h-5 text-danger" />;
  };

  const allHealthy = Object.values(status.services).every(s => s.status === 'healthy');

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <ServerIcon className="w-6 h-6 text-primary" />
                System Status
              </h2>
              <p className="text-text-secondary mt-1">
                {allHealthy 
                  ? 'All systems operational. Everything is working smoothly.'
                  : 'Some services need attention.'}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefresh}
              loading={isRefreshing}
              leftIcon={<ArrowPathIcon className="w-4 h-4" />}
            >
              Refresh
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {Object.entries(status.services).map(([name, service]) => (
              <div key={name} className="p-3 bg-surface-1 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize">{name}</span>
                  {getStatusIcon(service.status)}
                </div>
                {getStatusBadge(service.status)}
                <div className="text-xs text-text-secondary mt-2">
                  {service.latency}ms latency
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Processing Status */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <ClockIcon className="w-6 h-6 text-primary" />
            Processing Status
          </h2>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Queue Size</span>
                <span>{status.queueSize} pending records</span>
              </div>
              <ProgressBar value={Math.min(100, (status.queueSize / 1000) * 100)} max={100} height="sm" className={''} />
              {status.queueSize > 100 && (
                <p className="text-xs text-warning mt-1">
                  Processing may be delayed. New data will appear within 5 minutes.
                </p>
              )}
            </div>
            
            <div className="p-3 bg-surface-1 rounded-lg">
              <div className="flex justify-between">
                <span className="text-sm text-text-secondary">Last Processing Run</span>
                <span className="text-sm">{new Date(status.lastProcessing.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-sm text-text-secondary">Records Processed</span>
                <span className="text-sm font-mono">{status.lastProcessing.recordsProcessed.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="p-3 bg-primary/5 rounded-lg">
              <div className="flex justify-between">
                <span className="text-sm text-text-secondary">System Uptime</span>
                <span className="text-sm font-medium">
                  {Math.floor(status.uptime / 3600)}h {Math.floor((status.uptime % 3600) / 60)}m
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="sm">
              Run Processing Now
            </Button>
            <Button variant="secondary" size="sm">
              View System Logs
            </Button>
            <Button variant="secondary" size="sm">
              Test Connection
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};