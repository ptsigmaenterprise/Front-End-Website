import React from "react";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import ChartCard from "../ui/ChartCard";

const VerticalBarChart = ({
  data,
  title,
  dataKey,
  xAxisKey,
  colors,
  minHeight = 180,
  showLegend = true,
  showXAxisTicks = true,
  isDarkMode = false,
}) => {
  const COLORS = colors || ["#8884d8"];
  const tooltipContentStyle = {
    backgroundColor: isDarkMode ? "#1F2937" : "#FFFFFF",
    borderColor: isDarkMode ? "#374151" : "#E5E7EB",
    borderRadius: 8,
  };
  const tooltipLabelStyle = {
    color: isDarkMode ? "#E0E7FF" : "#1F2937",
    fontWeight: 600,
  };
  const tooltipItemStyle = {
    color: isDarkMode ? "#F3F4F6" : "#111827",
  };
  return (
    <ChartCard title={title} isDarkMode={isDarkMode}>
      <div className="w-full h-full" style={{ minHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart
            data={data}
            margin={{ top: 10, right: 16, left: -26, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey={xAxisKey}
              interval={0}
              tick={showXAxisTicks ? { fontSize: 12 } : false}
              tickLine={showXAxisTicks}
              axisLine={showXAxisTicks}
              tickMargin={showXAxisTicks ? 10 : 0}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, (dataMax) => Math.max(dataMax || 0, 0) + 1]}
              tickMargin={4}
            />
            <Tooltip
              contentStyle={tooltipContentStyle}
              labelStyle={tooltipLabelStyle}
              itemStyle={tooltipItemStyle}
            />
            {showLegend && <Legend />}
            <Bar dataKey={dataKey}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default VerticalBarChart;
