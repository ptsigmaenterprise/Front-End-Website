import React from "react";

const StatCard = ({ icon, title, value, color }) => (
  <div className="hover-scale bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4 border-2 border-indigo-500 transition-shadow">
    <div className={`rounded-full p-3 ${color}`}>{icon}</div>
    <div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

export default StatCard;
