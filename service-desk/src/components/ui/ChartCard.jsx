import React from "react";

const ChartCard = ({ title, children, className = "", noBorder = false, isDarkMode = false }) => {
  return (
    <div
      className={`${noBorder ? "" : `border-2 ${isDarkMode ? "border-indigo-400" : "border-indigo-500"}`} rounded-3xl shadow-lg h-full flex flex-col transition-colors duration-300 ${className} ${
        isDarkMode ? "shadow-gray-900/50" : ""
      }`}
    >
      <div className={`p-4 rounded-t-2xl ${isDarkMode ? "bg-indigo-400" : "bg-indigo-500"}`}>
        <h3 className="text-xl font-bold text-white">{title}</h3>
      </div>
      <div className={`p-6 rounded-b-3xl flex-1 flex transition-colors duration-300 ${
        isDarkMode ? "bg-gray-800" : "bg-white"
      }`}>
        <div className="w-full h-full">{children}</div>
      </div>
    </div>
  );
};

export default ChartCard;
