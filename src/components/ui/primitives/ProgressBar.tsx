import { motion } from 'framer-motion';

interface ProgressBarProps {
  className: string
  value: number;
  max?: number;
  color?: 'success' | 'warning' | 'danger' | 'primary';
  height?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const colorMap = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  primary: 'bg-primary',
};

const heightMap = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

export const ProgressBar = ({
  value,
  max = 100,
  color = 'primary',
  height = 'md',
  showLabel = false,
}: ProgressBarProps) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between mb-1">
          <span className="text-sm text-text-secondary">{value}%</span>
          <span className="text-sm text-text-secondary">{max}%</span>
        </div>
      )}
      <div className={`w-full bg-surface-2 rounded-full overflow-hidden ${heightMap[height]}`}>
        <motion.div
          className={`${colorMap[color]} rounded-full h-full`}
          style={{ width: `${percentage}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};