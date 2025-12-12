import React from "react";

const DetailItem = ({ label, value, options, level, isDarkMode = false }) => {
  const displayValue =
    options.find((option) => option.value === value)?.label || value;

  const getLevelColor = (indicator) => {
    switch (indicator?.toUpperCase()) {
      case "CRITICAL":
        return "bg-purple-600";
      case "HIGH":
        return "bg-red-500";
      case "MEDIUM":
        return "bg-yellow-500";
      case "LOW":
        return "bg-green-500";
      default:
        return "bg-gray-400";
    }
  };

  const colorClass = getLevelColor(level || value);

  return (
    <div>
      <div className="flex justify-between items-center">
        <span className={`text-white text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center mr-3 ${isDarkMode ? "bg-indigo-700" : "bg-indigo-500"}`}>
          {label}
        </span>
        <span
          className={`text-sm font-bold text-white rounded-full w-32 inline-block text-center px-2 py-1 ${colorClass}`}
        >
          {displayValue || "N/A"}
        </span>
      </div>
    </div>
  );
};

export default DetailItem;
