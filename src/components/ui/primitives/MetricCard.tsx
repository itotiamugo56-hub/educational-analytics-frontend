import React from 'react';

type MetricCardProps = {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  subtitle: string
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
};

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, trend, className = '' }) => {
  const trendColor = trend?.isPositive ? 'var(--color-success)' : 'var(--color-danger)';
  const trendIcon = trend?.isPositive ? '▲' : '▼';

  return (
    <div
      className={`p-4 rounded-lg transition-all duration-300 ${className}`}
      style={{
        backgroundColor: "var(--color-surface)",
        color: "var(--color-on-surface)",
        boxShadow: "var(--elevation-card)",
      }}
    >
      <div className="flex items-center mb-2">
        {icon && <div className="mr-4">{icon}</div>}
        <h4 className="text-lg font-bold">{title}</h4>
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      {trend && (
        <p className="text-sm mt-2" style={{ color: trendColor }}>
          {trendIcon} {Math.abs(trend.value)}% from last period
        </p>
      )}
    </div>
  );
};

export default MetricCard;