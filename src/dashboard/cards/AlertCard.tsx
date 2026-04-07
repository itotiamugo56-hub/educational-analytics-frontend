import { Card } from '../../components/ui/primitives/Card';
import { Badge } from '../../components/ui/primitives/Badge';
import { Button } from '../../components/ui/primitives/Button';
import { ExclamationTriangleIcon, InformationCircleIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface AlertCardProps {
  id: string;
  severity: 'critical' | 'warning' | 'info' | 'success';
  message: string;
  action?: () => void;
  dismissible?: boolean;
  onDismiss?: (id: string) => void;
}

const getSeverityConfig = (severity: AlertCardProps['severity']) => {
  switch (severity) {
    case 'critical':
      return {
        icon: ExclamationTriangleIcon,
        color: 'danger',
        bgColor: 'bg-danger/10',
        borderColor: 'border-danger',
        textColor: 'text-danger',
        badgeLabel: 'Critical',
      };
    case 'warning':
      return {
        icon: ExclamationTriangleIcon,
        color: 'warning',
        bgColor: 'bg-warning/10',
        borderColor: 'border-warning',
        textColor: 'text-warning',
        badgeLabel: 'Warning',
      };
    case 'info':
      return {
        icon: InformationCircleIcon,
        color: 'info',
        bgColor: 'bg-info/10',
        borderColor: 'border-info',
        textColor: 'text-info',
        badgeLabel: 'Info',
      };
    case 'success':
      return {
        icon: CheckCircleIcon,
        color: 'success',
        bgColor: 'bg-success/10',
        borderColor: 'border-success',
        textColor: 'text-success',
        badgeLabel: 'Success',
      };
  }
};

export const AlertCard = ({ id, severity, message, action, dismissible = true, onDismiss }: AlertCardProps) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const config = getSeverityConfig(severity);
  const Icon = config.icon;

  if (isDismissed) return null;

  return (
    <Card variant="elevated" className={`overflow-hidden border-l-4 ${config.borderColor}`}>
      <div className={`p-4 ${config.bgColor}`}>
        <div className="flex items-start gap-3">
          <Icon className={`w-5 h-5 ${config.textColor} shrink-0 mt-0.5`} />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge color={config.color as any} size="sm">
                {config.badgeLabel}
              </Badge>
            </div>
            <p className="text-sm">{message}</p>
            {action && (
              <Button
                size="sm"
                variant="ghost"
                onClick={action}
                className={`mt-2 ${config.textColor}`}
              >
                Take Action →
              </Button>
            )}
          </div>
          {dismissible && onDismiss && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsDismissed(true);
                onDismiss(id);
              }}
              className="p-1"
            >
              <XMarkIcon className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};