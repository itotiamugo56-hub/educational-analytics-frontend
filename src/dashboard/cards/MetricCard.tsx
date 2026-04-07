import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/ui/primitives/Card';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, MinusIcon } from '@heroicons/react/24/outline';

interface MetricCardProps {
  title: string;
  value: number | string;
  trend?: number;
  unit?: string;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
  onClick?: () => void;
  loading?: boolean;
}

export const MetricCard = ({ 
  title, 
  value, 
  trend, 
  unit, 
  color = 'primary', 
  icon, 
  onClick, 
  loading 
}: MetricCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const getTrendIcon = () => {
    if (!trend) return <MinusIcon className="w-3 h-3" />;
    if (trend > 0) return <ArrowTrendingUpIcon className="w-3 h-3" />;
    return <ArrowTrendingDownIcon className="w-3 h-3" />;
  };

  const getTrendColor = () => {
    if (!trend) return 'text-neutral';
    if (trend > 0) return 'text-success';
    return 'text-danger';
  };

  const getValueColor = () => {
    if (color === 'success') return 'text-success';
    if (color === 'warning') return 'text-warning';
    if (color === 'danger') return 'text-danger';
    return 'text-primary';
  };

  if (loading) {
    return (
      <Card variant="elevated" className="p-5">
        <div className="animate-pulse">
          <div className="h-4 w-24 bg-surface-2 rounded mb-3" />
          <div className="h-8 w-16 bg-surface-2 rounded" />
        </div>
      </Card>
    );
  }

  return (
    <Card 
      variant="elevated" 
      hoverable
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="cursor-pointer transition-all duration-200 relative overflow-hidden group"
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <span className="text-sm text-text-secondary">{title}</span>
          {icon && <div className="text-text-secondary">{icon}</div>}
        </div>
        
        <div className="flex items-baseline gap-1">
          <span className={`text-3xl font-bold ${getValueColor()}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
          {unit && <span className="text-sm text-text-secondary">{unit}</span>}
        </div>
        
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-2">
            <span className={getTrendColor()}>{getTrendIcon()}</span>
            <span className={`text-xs ${getTrendColor()}`}>
              {Math.abs(trend)}% from last period
            </span>
          </div>
        )}
      </div>
      
      {/* Hover indicator */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isHovered ? 1 : 0 }}
        className={`absolute bottom-0 left-0 right-0 h-1 bg-${color}`}
        style={{ transformOrigin: 'left' }}
      />
    </Card>
  );
};