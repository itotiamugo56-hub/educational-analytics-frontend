import { useMemo } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../../design-tokens/ThemeProvider';

interface MiniKPIChartProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
}

export const MiniKPIChart = ({
  data,
  color,
  height = 48,
  width = 120,
}: MiniKPIChartProps) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const chartData = useMemo(() => {
    return data.map((value, index) => ({ index, value }));
  }, [data]);

  const lineColor = color || 'var(--color-primary)';

  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={chartData}>
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <div
                  className="px-2 py-1 rounded text-xs"
                  style={{
                    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                    border: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
                  }}
                >
                  {payload[0].value}
                </div>
              );
            }
            return null;
          }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={lineColor}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};