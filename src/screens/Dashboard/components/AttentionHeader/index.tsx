import { Typography } from '../../../../components/ui/primitives/Typography';
import { Button } from '../../../../components/ui/primitives/Button';
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface AttentionHeaderProps {
  attentionCount: number;
  lastUpdated: Date;
  onRefresh: () => void;
}

export const AttentionHeader = ({ attentionCount, lastUpdated, onRefresh }: AttentionHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <Typography variant="h1" className="text-3xl font-bold">
          Welcome back 👋
        </Typography>
        <div className="flex items-center gap-2 mt-2">
          {attentionCount > 0 ? (
            <>
              <ExclamationTriangleIcon className="w-5 h-5 text-warning" />
              <Typography variant="body" className="text-text-secondary">
                <span className="font-semibold text-warning">{attentionCount}</span> items need your attention
              </Typography>
            </>
          ) : (
            <Typography variant="body" className="text-text-secondary">
              Everything looks good! ✨
            </Typography>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Typography variant="caption" className="text-text-secondary">
          Updated {formatRelativeTime(lastUpdated)}
        </Typography>
        <Button variant="ghost" size="sm" onClick={onRefresh} leftIcon={<ArrowPathIcon className="w-4 h-4" />}>
          Refresh
        </Button>
      </div>
    </div>
  );
};

const formatRelativeTime = (date: Date): string => {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds} seconds ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
};