import { motion } from 'framer-motion';
import { Button } from '../../components/ui/primitives/Button';
import { ClockIcon, StarIcon } from '@heroicons/react/24/outline';

interface Action {
  id: string;
  label: string;
  icon?: string;
  primary?: boolean;
}

interface ActionZoneProps {
  actions: Action[];
  role: string;
  recentActions: string[];
}

export const ActionZone = ({ actions, role, recentActions }: ActionZoneProps) => {
  const primaryAction = actions.find(a => a.primary);
  const secondaryActions = actions.filter(a => !a.primary);

  return (
    <div className="mb-8 p-4 bg-surface-1 rounded-2xl border border-border">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          {primaryAction && (
            <Button variant="primary" size="lg">
              {primaryAction.icon} {primaryAction.label}
            </Button>
          )}
          {secondaryActions.map((action) => (
            <Button key={action.id} variant="secondary" size="md">
              {action.icon} {action.label}
            </Button>
          ))}
        </div>
        
        {recentActions.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <ClockIcon className="w-4 h-4" />
            <span>Recent: {recentActions.slice(0, 3).join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  );
};