import React from "react";

const BarChart = ({ title, data, isDarkMode = false }) => (
  <div className={`p-6 rounded-xl shadow-lg border-2 border-indigo-500 transition-colors duration-300 ${
    isDarkMode ? "bg-gray-800 shadow-gray-900/50" : "bg-white"
  }`}>
    <h3 className={`font-bold text-lg mb-4 ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>{title}</h3>
    <div className="space-y-4">
      {data.map((item) => {
        const percentage = item.total > 0 ? (item.value / item.total) * 100 : 0;
        return (
          <div key={item.label}>
            <div className="flex justify-between mb-1">
              <span className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                {item.label}
              </span>
              <span className={`text-sm font-bold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                {item.value}
              </span>
            </div>
            <div className={`w-full rounded-full h-2.5 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}>
              <div
                className={`${item.color} h-2.5 rounded-full`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default BarChart;