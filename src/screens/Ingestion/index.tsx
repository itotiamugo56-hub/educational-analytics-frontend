import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDynamicData } from './hooks/useDynamicData';
import { IngestionTabs } from './components/IngestionTabs';
import { ExcelUploader } from './components/ExcelUploader';
import { ManualEntry } from './components/ManualEntry';
import { BatchImport } from './components/BatchImport';
import { IngestionQueue } from './components/IngestionQueue';
import { History } from './components/History';
import { Card } from '../../components/ui/primitives/Card';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { useToast } from '../../components/ui/overlays/ToastProvider';
import { 
  CloudArrowUpIcon, 
  PencilSquareIcon, 
  QueueListIcon,
  ClockIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

type IngestionTab = 'upload' | 'manual' | 'batch' | 'queue' | 'history';

export const Ingestion = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<IngestionTab>(
    () => (searchParams.get('tab') as IngestionTab) || 'upload'
  );
  
  const dynamicData = useDynamicData();
  const subjects = dynamicData.data?.subjects || [];
  const classes = dynamicData.data?.classes || [];
  const students = dynamicData.data?.students || [];
  const isLoading = dynamicData.isLoading;
  const error = dynamicData.error;
  const refetch = dynamicData.refetch;
  const { showToast } = useToast();

  // Sync URL with state
  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as IngestionTab);
  };

  const tabs = [
    { id: 'upload', label: '📁 Smart Upload', icon: CloudArrowUpIcon, description: 'Excel/CSV upload with AI mapping' },
    { id: 'manual', label: '✏️ Quick Entry', icon: PencilSquareIcon, description: 'Add single records manually' },
    { id: 'batch', label: '⚡ Batch Import', icon: QueueListIcon, description: 'Google Sheets & APIs' },
    { id: 'queue', label: '📊 Processing Queue', icon: ClockIcon, description: 'Track ongoing imports' },
    { id: 'history', label: '📜 History', icon: ClockIcon, description: 'View past ingestions' },
  ];

  if (isLoading) return <IngestionSkeleton />;
  if (error) return <IngestionError error={error} onRetry={refetch} />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center gap-2">
                <SparklesIcon className="w-8 h-8" />
                Smart Data Ingestion
              </h1>
              <p className="text-text-secondary mt-2">
                Upload Excel files, connect Google Sheets, or enter data manually. Our AI will automatically detect columns and map them to your school's data structure.
              </p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <Card variant="elevated" className="p-3 text-center">
              <div className="text-2xl font-bold text-primary">{subjects.length}</div>
              <div className="text-xs text-text-secondary">Subjects in System</div>
            </Card>
            <Card variant="elevated" className="p-3 text-center">
              <div className="text-2xl font-bold text-primary">{classes.length}</div>
              <div className="text-xs text-text-secondary">Classes</div>
            </Card>
            <Card variant="elevated" className="p-3 text-center">
              <div className="text-2xl font-bold text-primary">{students.length}</div>
              <div className="text-xs text-text-secondary">Students</div>
            </Card>
            <Card variant="elevated" className="p-3 text-center">
              <div className="text-2xl font-bold text-success">Ready</div>
              <div className="text-xs text-text-secondary">System Status</div>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <IngestionTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {activeTab === 'upload' && (
              <ExcelUploader 
                subjects={subjects}
                classes={classes}
                students={students}
              />
            )}
            {activeTab === 'manual' && (
              <ManualEntry 
                subjects={subjects}
                classes={classes}
                students={students}
              />
            )}
            {activeTab === 'batch' && (
              <BatchImport />
            )}
            {activeTab === 'queue' && (
              <IngestionQueue />
            )}
            {activeTab === 'history' && (
              <History />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const IngestionSkeleton = () => (
  <div className="max-w-350 mx-auto px-6 py-8">
    <Skeleton height="60px" className="mb-8" />
    <div className="grid grid-cols-4 gap-4 mb-8">
      <Skeleton height="80px" />
      <Skeleton height="80px" />
      <Skeleton height="80px" />
      <Skeleton height="80px" />
    </div>
    <Skeleton height="400px" />
  </div>
);

const IngestionError = ({ error, onRetry }: { error: any; onRetry: () => void }) => (
  <div className="text-center py-12">
    <div className="text-4xl mb-4">⚠️</div>
    <h2 className="text-xl font-semibold mb-2">Failed to load data</h2>
    <p className="text-text-secondary mb-4">{error?.message || 'Please check your connection'}</p>
    <button onClick={onRetry} className="px-4 py-2 bg-primary text-white rounded-lg">
      Try Again
    </button>
  </div>
);