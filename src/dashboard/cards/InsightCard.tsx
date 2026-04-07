import { Card } from '../../components/ui/primitives/Card';
import { Badge } from '../../components/ui/primitives/Badge';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface Insight {
  id: string;
  title: string;
  description: string;
  chart?: string;
  trend?: number;
  value?: number;
}

interface InsightCardProps {
  insight: Insight;
  expanded: boolean;
  onExpand: () => void;
  onClick: () => void;
}

export const InsightCard = ({ insight, expanded, onExpand, onClick }: InsightCardProps) => {
  return (
    <Card variant="elevated" hoverable className="overflow-hidden">
      <div className="p-5 cursor-pointer" onClick={onClick}>
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold">{insight.title}</h3>
          {insight.trend !== undefined && (
            <Badge color={insight.trend > 0 ? 'success' : insight.trend < 0 ? 'danger' : 'neutral'} size="sm">
              {insight.trend > 0 ? `+${insight.trend}%` : `${insight.trend}%`}
            </Badge>
          )}
        </div>
        <p className="text-sm text-text-secondary">{insight.description}</p>
        
        {insight.value !== undefined && (
          <div className="mt-3 text-2xl font-bold text-primary">{insight.value}</div>
        )}
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          className="mt-3 text-xs text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? 'Show less' : 'Show more'}
          {expanded ? <ChevronUpIcon className="w-3 h-3" /> : <ChevronDownIcon className="w-3 h-3" />}
        </button>
      </div>
      
      {expanded && (
        <div className="p-4 bg-surface-1 border-t border-border">
          <p className="text-sm text-text-secondary">
            Expanded details for {insight.title}. This shows more information about the insight.
          </p>
        </div>
      )}
    </Card>
  );
};