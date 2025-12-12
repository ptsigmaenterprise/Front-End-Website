import React from "react";

const DetailItem = ({ label, value, options, level, isEditing, onChange, isDarkMode }) => {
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

  if (isEditing) {
    return (
      <div>
        <div className="flex justify-between items-center">
          <span className={`text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center mr-3 ${isDarkMode ? "bg-indigo-700 text-white" : "bg-indigo-500 text-white"}`}>
            {label}
          </span>
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`text-sm font-bold rounded-full w-32 px-2 py-1 border-2 focus:outline-none focus:ring-2 ${isDarkMode ? "bg-gray-700 text-gray-200 border-indigo-500 focus:ring-indigo-400" : "text-gray-700 border-indigo-500 focus:ring-indigo-400"}`}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center">
        <span className={`text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center mr-3 ${isDarkMode ? "bg-indigo-700 text-white" : "bg-indigo-500 text-white"}`}>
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
