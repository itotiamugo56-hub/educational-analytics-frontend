import { Typography } from '../../../../components/ui/primitives/Typography';
import { Button } from '../../../../components/ui/primitives/Button';
import { ChartBarIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface EmptyStateProps {
  onIngest: () => void;
}

export const EmptyState = ({ onIngest }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-96 text-center">
      <div className="w-24 h-24 bg-surface-1 rounded-full flex items-center justify-center mb-6">
        <ChartBarIcon className="w-12 h-12 text-text-secondary" />
      </div>
      <Typography variant="h3" className="mb-2">
        Welcome to Your Analytics Hub
      </Typography>
      <Typography variant="body" className="text-text-secondary max-w-md mb-8">
        Start by ingesting your first student data. We'll automatically create classes, subjects, and track performance.
      </Typography>
      <Button variant="primary" onClick={onIngest}>
        <ArrowPathIcon className="w-5 h-5 mr-2" />
        Ingest Sample Data
      </Button>
    </div>
  );
};