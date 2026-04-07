// src/components/charts/FunnelChart.tsx
import React from 'react';
import { FunnelChart as RechartsFunnelChart, Funnel, Tooltip, ResponsiveContainer } from 'recharts';

type FunnelChartProps = {
  data: { name: string; value: number }[];
};

const FunnelChart: React.FC<FunnelChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsFunnelChart data={data}>
        <Funnel dataKey="value" nameKey="name" />
        <Tooltip />
      </RechartsFunnelChart>
    </ResponsiveContainer>
  );
};

export default FunnelChart;