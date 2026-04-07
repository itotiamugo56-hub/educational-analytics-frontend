import { useMemo } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../../design-tokens/ThemeProvider';

interface SparklineProps {
  data: number[];
  height?: number;
  width?: number | `${number}%`;
  color?: string;
  strokeWidth?: number;
  showTooltip?: boolean;
}

export const Sparkline = ({
  data,
  height = 48,
  width = '100%',
  color,
  strokeWidth = 2,
  showTooltip = true,
}: SparklineProps) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const chartData = useMemo(() => {
    return data.map((value, index) => ({ index, value }));
  }, [data]);

  const lineColor = color || 'var(--color-primary)';

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="px-2 py-1 rounded text-xs shadow-lg"
          style={{
            backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
            border: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
            color: isDark ? '#F9FAFB' : '#111827',
          }}
        >
          Score: {payload[0].value}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={chartData}>
        {showTooltip && <Tooltip content={<CustomTooltip />} />}
        <Line
          type="monotone"
          dataKey="value"
          stroke={lineColor}
          strokeWidth={strokeWidth}
          dot={false}
          isAnimationActive={true}
          animationDuration={500}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};