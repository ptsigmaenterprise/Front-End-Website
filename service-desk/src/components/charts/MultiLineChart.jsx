import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ChartCard from "../ui/ChartCard";

const MultiLineChart = ({
  data,
  title,
  lines,
  xAxisKey,
  minHeight = 200,
  noBorder = false,
  isDarkMode = false,
}) => {
  const safeLines = Array.isArray(lines) ? lines : [];

  return (
    <ChartCard title={title} noBorder={noBorder} isDarkMode={isDarkMode}>
      <div className="w-full" style={{ minHeight, height: minHeight }}>
        <ResponsiveContainer width="100%" height={minHeight}>
          <RechartsLineChart
            data={data}
            margin={{ top: 10, right: 16, left: -18, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxisKey} />
            <YAxis allowDecimals={false} tickMargin={4} />
            <Tooltip />
            <Legend />
            {safeLines.map((line) => (
              <Line
                key={line.dataKey}
                type="monotone"
                dataKey={line.dataKey}
                stroke={line.color || "#8884d8"}
                name={line.name}
                activeDot={{ r: 6 }}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default MultiLineChart;
