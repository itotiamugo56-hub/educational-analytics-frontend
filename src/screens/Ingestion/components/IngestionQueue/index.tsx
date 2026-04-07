import { useState, useEffect } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';
import { 
  QueueListIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface QueueItem {
  id: string;
  name: string;
  type: 'upload' | 'api' | 'google';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  records: number;
  createdAt: string;
  error?: string;
}

export const IngestionQueue = () => {
  const [queue, setQueue] = useState<QueueItem[]>([
    {
      id: '1',
      name: 'Grade_5_Exam_Results.xlsx',
      type: 'upload',
      status: 'processing',
      progress: 65,
      records: 124,
      createdAt: '2024-03-28 10:30 AM',
    },
    {
      id: '2',
      name: 'Student_Information_System_Sync',
      type: 'api',
      status: 'pending',
      progress: 0,
      records: 0,
      createdAt: '2024-03-28 10:45 AM',
    },
    {
      id: '3',
      name: 'Google_Sheets_Backup',
      type: 'google',
      status: 'completed',
      progress: 100,
      records: 89,
      createdAt: '2024-03-28 09:15 AM',
    },
  ]);
  
  const { showToast } = useToast();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'processing':
        return <Badge color="warning" size="sm">🟡 Processing</Badge>;
      case 'completed':
        return <Badge color="success" size="sm">✅ Completed</Badge>;
      case 'failed':
        return <Badge color="danger" size="sm">❌ Failed</Badge>;
      default:
        return <Badge color="neutral" size="sm">⏳ Pending</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'upload':
        return '📁';
      case 'api':
        return '🔌';
      case 'google':
        return '☁️';
      default:
        return '📄';
    }
  };

  const handleRetry = (id: string) => {
    showToast({ message: 'Retrying import...', variant: 'info' });
  };

  const handleCancel = (id: string) => {
    setQueue(queue.filter(item => item.id !== id));
    showToast({ message: 'Import cancelled', variant: 'info' });
  };

  return (
    <div className="space-y-6">
      {/* Queue Header */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <QueueListIcon className="w-6 h-6 text-primary" />
                Processing Queue
              </h2>
              <p className="text-text-secondary mt-1">
                Track your data imports in real-time
              </p>
            </div>
            <Button variant="secondary" size="sm">
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {/* Queue Items */}
      <div className="space-y-3">
        {queue.map((item) => (
          <Card key={item.id} variant="elevated" className="overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-2xl">{getTypeIcon(item.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{item.name}</h3>
                      {getStatusBadge(item.status)}
                    </div>
                    <div className="text-xs text-text-secondary mt-1">
                      {item.records} records • {item.createdAt}
                    </div>
                    
                    {/* Progress Bar */}
                    {item.status !== 'completed' && item.status !== 'failed' && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Processing...</span>
                          <span>{item.progress}%</span>
                        </div>
                        <ProgressBar value={item.progress} max={100} height="sm" className={''} />
                      </div>
                    )}
                    
                    {/* Error Message */}
                    {item.status === 'failed' && item.error && (
                      <div className="mt-2 text-sm text-danger">
                        Error: {item.error}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex gap-2">
                  {item.status === 'failed' && (
                    <Button size="sm" variant="secondary" onClick={() => handleRetry(item.id)}>
                      Retry
                    </Button>
                  )}
                  {(item.status === 'pending' || item.status === 'failed') && (
                    <Button size="sm" variant="ghost" onClick={() => handleCancel(item.id)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {queue.length === 0 && (
        <Card variant="elevated" className="p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <h3 className="text-lg font-semibold mb-2">No active imports</h3>
          <p className="text-text-secondary">
            Your queue is empty. Start by uploading a file or connecting a data source.
          </p>
        </Card>
      )}

      {/* Processing Stats */}
      <Card variant="elevated">
        <div className="p-6">
          <h3 className="font-semibold mb-4">Today's Summary</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-success">3</div>
              <div className="text-xs text-text-secondary">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning">1</div>
              <div className="text-xs text-text-secondary">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">245</div>
              <div className="text-xs text-text-secondary">Records Imported</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};