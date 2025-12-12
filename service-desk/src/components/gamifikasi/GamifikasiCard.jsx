import React from "react";

const GamifikasiCard = ({ title, children, isDarkMode = false, className = "" }) => {
  return (
    <div
      className={`rounded-3xl shadow-lg transition-colors duration-300 flex flex-col border-2 border-indigo-500 ${
        isDarkMode ? "shadow-gray-900/50" : ""
      } ${className}`}
    >
      <div
        className={`p-4 rounded-t-3xl ${
          isDarkMode ? "bg-indigo-500/80" : "bg-indigo-500"
        }`}
      >
        <h3 className="text-xl font-bold text-white">{title}</h3>
      </div>
      <div
        className={`p-5 rounded-b-3xl transition-colors duration-300 flex-grow ${
          isDarkMode ? "bg-gray-800/80" : "bg-white/90"
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default GamifikasiCard;
