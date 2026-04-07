import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/primitives/Button';
import { Card } from '../../components/ui/primitives/Card';

interface DeepZoneProps {
  onBack: () => void;
}

export const DeepZone = ({ onBack }: DeepZoneProps) => {
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} leftIcon={<ArrowLeftIcon className="w-4 h-4" />}>
        Back to Overview
      </Button>
      
      <Card variant="elevated" className="p-6">
        <h2 className="text-xl font-semibold mb-4">Detailed View</h2>
        <p className="text-text-secondary">
          This is the deep zone where detailed content appears when you drill down from insights.
        </p>
      </Card>
    </div>
  );
};