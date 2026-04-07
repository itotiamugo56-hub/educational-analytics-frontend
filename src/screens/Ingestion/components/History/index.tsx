import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Input } from '../../../../components/ui/primitives/Input';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';
import { 
  ClockIcon,
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  ArrowPathIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

interface HistoryItem {
  id: string;
  name: string;
  type: 'upload' | 'api' | 'google' | 'manual';
  status: 'success' | 'partial' | 'failed';
  recordsTotal: number;
  recordsSuccess: number;
  recordsFailed: number;
  createdAt: string;
  completedAt: string;
  user: string;
}

export const History = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'success' | 'partial' | 'failed'>('all');
  const { showToast } = useToast();

  const historyItems: HistoryItem[] = [
    {
      id: '1',
      name: 'Grade_5_Exam_Results.xlsx',
      type: 'upload',
      status: 'success',
      recordsTotal: 124,
      recordsSuccess: 124,
      recordsFailed: 0,
      createdAt: '2024-03-28 10:30 AM',
      completedAt: '2024-03-28 10:32 AM',
      user: 'Admin',
    },
    {
      id: '2',
      name: 'Student_Information_System_Sync',
      type: 'api',
      status: 'partial',
      recordsTotal: 250,
      recordsSuccess: 245,
      recordsFailed: 5,
      createdAt: '2024-03-27 02:00 AM',
      completedAt: '2024-03-27 02:15 AM',
      user: 'System',
    },
    {
      id: '3',
      name: 'Google_Sheets_Backup',
      type: 'google',
      status: 'success',
      recordsTotal: 89,
      recordsSuccess: 89,
      recordsFailed: 0,
      createdAt: '2024-03-27 09:15 AM',
      completedAt: '2024-03-27 09:20 AM',
      user: 'Admin',
    },
    {
      id: '4',
      name: 'Manual_Entry_Batch',
      type: 'manual',
      status: 'failed',
      recordsTotal: 15,
      recordsSuccess: 0,
      recordsFailed: 15,
      createdAt: '2024-03-26 03:00 PM',
      completedAt: '2024-03-26 03:01 PM',
      user: 'Teacher',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge color="success" size="sm">✅ Complete</Badge>;
      case 'partial':
        return <Badge color="warning" size="sm">⚠️ Partial</Badge>;
      case 'failed':
        return <Badge color="danger" size="sm">❌ Failed</Badge>;
      default:
        return <Badge color="neutral" size="sm">Unknown</Badge>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'upload':
        return '📁 File Upload';
      case 'api':
        return '🔌 API Sync';
      case 'google':
        return '☁️ Google Sheets';
      case 'manual':
        return '✏️ Manual Entry';
      default:
        return '📄 Other';
    }
  };

  const handleReimport = (item: HistoryItem) => {
    showToast({ message: `Re-importing ${item.name}...`, variant: 'info' });
  };

  const handleDownloadReport = (item: HistoryItem) => {
    showToast({ message: `Downloading report for ${item.name}`, variant: 'success' });
  };

  const filteredItems = historyItems.filter(item => {
    if (filter !== 'all' && item.status !== filter) return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <ClockIcon className="w-6 h-6 text-primary" />
                Import History
              </h2>
              <p className="text-text-secondary mt-1">
                View past data imports and their status
              </p>
            </div>
            <Button variant="secondary" size="sm">
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <Input
                          placeholder="Search imports..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="pl-10" label={''}            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              filter === 'all' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('success')}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              filter === 'success' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            Success
          </button>
          <button
            onClick={() => setFilter('partial')}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              filter === 'partial' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            Partial
          </button>
          <button
            onClick={() => setFilter('failed')}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              filter === 'failed' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            Failed
          </button>
        </div>
      </div>

      {/* History List */}
      <div className="space-y-3">
        {filteredItems.map((item) => (
          <Card key={item.id} variant="elevated">
            <div className="p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold">{item.name}</h3>
                    {getStatusBadge(item.status)}
                    <span className="text-xs text-text-secondary">{getTypeLabel(item.type)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                    <div>
                      <div className="text-text-secondary">Total Records</div>
                      <div className="font-medium">{item.recordsTotal.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary">Successful</div>
                      <div className="font-medium text-success">{item.recordsSuccess.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary">Failed</div>
                      <div className="font-medium text-danger">{item.recordsFailed.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary">Duration</div>
                      <div className="font-medium text-xs">
                        {new Date(item.createdAt).toLocaleTimeString()} - {new Date(item.completedAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-xs text-text-secondary mt-2">
                    Imported by {item.user} • {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleReimport(item)}
                  >
                    <ArrowPathIcon className="w-4 h-4 mr-1" />
                    Re-import
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDownloadReport(item)}
                  >
                    <DocumentArrowDownIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger hover:text-danger"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {/* Error details for failed imports */}
              {item.status === 'failed' && (
                <div className="mt-3 p-2 bg-danger/5 rounded text-sm text-danger">
                  <strong>Error:</strong> Failed to process records. Please check data format and try again.
                </div>
              )}
              
              {item.status === 'partial' && (
                <div className="mt-3 p-2 bg-warning/5 rounded text-sm text-warning">
                  <strong>Warning:</strong> 5 records failed due to missing student IDs. Review and re-upload corrected data.
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 && (
        <Card variant="elevated" className="p-12 text-center">
          <div className="text-4xl mb-3">📜</div>
          <h3 className="text-lg font-semibold mb-2">No import history</h3>
          <p className="text-text-secondary">
            {search ? 'No imports match your search.' : 'Start by importing your first data file.'}
          </p>
        </Card>
      )}
    </div>
  );
};