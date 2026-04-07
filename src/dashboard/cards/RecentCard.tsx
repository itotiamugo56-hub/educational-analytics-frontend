import { Card } from '../../components/ui/primitives/Card';
import { DocumentTextIcon, BellIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: string;
}

interface RecentCardProps {
  item: RecentItem;
  onClick: () => void;
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'import':
      return <CloudArrowUpIcon className="w-4 h-4 text-primary" />;
    case 'alert':
      return <BellIcon className="w-4 h-4 text-warning" />;
    default:
      return <DocumentTextIcon className="w-4 h-4 text-text-secondary" />;
  }
};

export const RecentCard = ({ item, onClick }: RecentCardProps) => {
  return (
    <Card variant="outlined" hoverable className="cursor-pointer" onClick={onClick}>
      <div className="p-4 flex items-center gap-3">
        {getTypeIcon(item.type)}
        <div className="flex-1">
          <div className="font-medium text-sm">{item.title}</div>
          <div className="text-xs text-text-secondary">{item.subtitle}</div>
        </div>
        <div className="text-xs text-text-secondary">{item.timestamp}</div>
      </div>
    </Card>
  );
};