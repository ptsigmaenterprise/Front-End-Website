import React from "react";
import { Clock, AlertTriangle } from "lucide-react";

const getProgressColor = (percentage) => {
  if (percentage > 100) return "bg-red-500";
  if (percentage > 80) return "bg-yellow-500";
  return "bg-green-500";
};

const formatTimeRemaining = (timeString) => {
    if (!timeString) return "-";
    if (timeString.startsWith("-")) {
        return <span className="text-red-600 font-semibold">Terlambat</span>;
    }
    const parts = timeString.split(" day");
    if (parts.length > 1) {
        return `${parts[0]} hari lagi`;
    }
    // Just show hours/minutes if less than a day
    return timeString.split('.')[0];
};

const SlaWarningTable = ({ tickets, isDarkMode = false }) => {
  return (
    <div className={`border-2 border-indigo-500 rounded-3xl shadow-lg h-full flex flex-col transition-colors duration-300 ${
      isDarkMode ? "shadow-gray-900/50" : ""
    }`}>
      <div className={`p-4 rounded-t-2xl ${isDarkMode ? "bg-indigo-600" : "bg-indigo-500"}`}>
        <h3 className="text-xl font-bold text-white">Tiket Mendekati SLA</h3>
      </div>
      <div className={`p-6 rounded-b-3xl flex-1 transition-colors duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
      {tickets && tickets.length > 0 ? (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.ticket_code} className={`border-b pb-3 last:border-b-0 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
              <div className="flex justify-between items-center mb-1">
                <span className={`font-semibold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>{ticket.ticket_name}</span>
                <span className={`text-xs font-mono px-2 py-1 rounded ${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>{ticket.ticket_code}</span>
              </div>
              <div className={`w-full rounded-full h-2.5 mb-2 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                <div
                  className={`h-2.5 rounded-full ${getProgressColor(ticket.progress_percentage)}`}
                  style={{ width: `${Math.min(ticket.progress_percentage, 100)}%` }}
                ></div>
              </div>
              <div className={`flex justify-between items-center text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                <div className="flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span>{formatTimeRemaining(ticket.time_remaining)}</span>
                </div>
                <span className="font-medium">{`${ticket.progress_percentage.toFixed(0)}%`}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className={isDarkMode ? "text-gray-400" : "text-gray-500"}>Tidak ada tiket yang mendekati SLA.</p>
        </div>
      )}
      </div>
    </div>
  );
};

export default SlaWarningTable;
