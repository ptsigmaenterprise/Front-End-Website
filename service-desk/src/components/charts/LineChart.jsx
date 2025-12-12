import React from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartCard from '../ui/ChartCard';

const LineChartComponent = ({
  data,
  title,
  dataKey,
  xAxisKey,
  lineColor,
  minHeight = 190,
  showLegend = true,
}) => {
  return (
    <ChartCard title={title}>
      <div className="w-full h-full" style={{ minHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart
            data={data}
            margin={{ top: 10, right: 16, left: -24, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxisKey} />
            <YAxis
              allowDecimals={false}
              domain={[0, (dataMax) => Math.max(dataMax || 0, 0) + 1]}
              tickMargin={4}
            />
            <Tooltip />
            {showLegend && <Legend />}
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={lineColor || '#8884d8'}
              activeDot={{ r: 8 }}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default LineChartComponent;
