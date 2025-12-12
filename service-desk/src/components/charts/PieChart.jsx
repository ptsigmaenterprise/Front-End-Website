import React from "react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ChartCard from "../ui/ChartCard";

const PieChartComponent = ({
  data,
  title,
  colors,
  minHeight = 180,
  noBorder = false,
  isDarkMode = false,
  showColorInfo = false,
}) => {
  const COLORS = colors || [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#AF19FF",
  ];
  const legendItems = (data || []).map((entry, index) => ({
    label: entry.name,
    color: COLORS[index % COLORS.length],
  }));
  const legendTextColor = isDarkMode ? "text-gray-200" : "text-gray-700";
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
    <ChartCard title={title} noBorder={noBorder} isDarkMode={isDarkMode}>
      <div className="w-full flex flex-col">
        <div className="w-full" style={{ minHeight, height: minHeight }}>
          <ResponsiveContainer width="100%" height={minHeight}>
            <RechartsPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius="70%"
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({
                  percent,
                  cx,
                  cy,
                  midAngle,
                  innerRadius,
                  outerRadius,
                }) => {
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const xPos =
                    cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                  const yPos =
                    cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                  return (
                    <text
                      x={xPos}
                      y={yPos}
                      fill="white"
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-bold"
                    >
                      {`${(percent * 100).toFixed(0)}%`}
                    </text>
                  );
                }}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [value, name]}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>

        {showColorInfo && legendItems.length > 0 && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {legendItems.map((legend) => (
              <div key={legend.label} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: legend.color }}
                  aria-hidden="true"
                />
                <span className={`font-medium ${legendTextColor}`}>
                  {legend.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ChartCard>
  );
};

export default PieChartComponent;
