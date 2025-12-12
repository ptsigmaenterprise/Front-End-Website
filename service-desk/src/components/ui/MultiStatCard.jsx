import React from "react";

const MultiStatCard = ({ title, color, children, icon, isDarkMode = false }) => {
  const borderColorMap = {
    "bg-indigo-500": "border-indigo-500",
    "bg-blue-500": "border-blue-500",
    "bg-green-500": "border-green-500",
    "bg-yellow-500": "border-yellow-500",
    "bg-purple-500": "border-purple-500",
    "bg-red-500": "border-red-500",
  };

  const borderColorClass = borderColorMap[color] || "border-indigo-200";

  return (
    <div className={`border-2 ${borderColorClass} rounded-2xl shadow-md h-full flex flex-col transition-colors duration-300 ${
      isDarkMode ? "shadow-gray-900/50" : ""
    }`}>
      <div className={`px-3 py-2 rounded-t-xl ${color}`}>
        <div className="flex items-center gap-2">
          {icon && <span className="flex items-center text-white">{icon}</span>}
          <p className="text-white text-base font-semibold">{title}</p>
        </div>
      </div>
      <div className={`rounded-b-2xl px-5 py-5 h-full flex items-center transition-colors duration-300 ${
        isDarkMode ? "bg-gray-800" : "bg-white"
      }`}>
        {children}
      </div>
    </div>
  );
};

export default MultiStatCard;
