import { useMemo } from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useTheme } from '../../design-tokens/ThemeProvider';

interface DataPoint {
  name: string;
  value: number;
  prediction?: boolean;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  showGrid?: boolean;
  showPrediction?: boolean;
  onPointClick?: (point: DataPoint) => void;
}

export const LineChart = ({
  data,
  height = 400,
  showGrid = true,
  showPrediction = false,
  onPointClick,
}: LineChartProps) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const chartData = useMemo(() => data, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="px-3 py-2 rounded-lg shadow-lg text-sm"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          <p className="font-semibold">{label}</p>
          <p>Score: {payload[0].value}</p>
          {payload[0].payload.prediction && (
            <p className="text-xs mt-1" style={{ color: 'var(--color-warning)' }}>
              Predicted
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
        onClick={(e: any) => {
          if (e && e.activePayload && onPointClick) {
            onPointClick(e.activePayload[0].payload);
          }
        }}
      >
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#E5E7EB'} />
        )}
        <XAxis
          dataKey="name"
          stroke={isDark ? '#9CA3AF' : '#6B7280'}
          tick={{ fill: isDark ? '#9CA3AF' : '#6B7280' }}
        />
        <YAxis
          stroke={isDark ? '#9CA3AF' : '#6B7280'}
          tick={{ fill: isDark ? '#9CA3AF' : '#6B7280' }}
          domain={[0, 100]}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: isDark ? '#4B5563' : '#D1D5DB' }} />
        <Line
          type="monotone"
          dataKey="value"
          stroke="var(--color-primary)"
          strokeWidth={2}
          dot={{ r: 4, fill: 'var(--color-primary)' }}
          activeDot={{ r: 6, fill: 'var(--color-primary-hover)' }}
        />
        {showPrediction && data.some(d => d.prediction) && (
          <ReferenceLine
            x={data.findIndex(d => d.prediction) - 1}
            stroke="var(--color-warning)"
            strokeDasharray="5 5"
            label={{ value: 'Prediction Start', position: 'top', fill: 'var(--color-warning)' }}
          />
        )}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
};