import React from "react";
import { Clock } from "lucide-react";

// Simple time ago function
const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " tahun yang lalu";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " bulan yang lalu";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " hari yang lalu";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " jam yang lalu";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " menit yang lalu";
    return Math.floor(seconds) + " detik yang lalu";
};


const OldestTicketsTable = ({ tickets, isDarkMode = false }) => {
  return (
    <div className={`border-2 border-indigo-500 rounded-3xl shadow-lg h-full flex flex-col transition-colors duration-300 ${
      isDarkMode ? "shadow-gray-900/50" : ""
    }`}>
      <div className={`p-4 rounded-t-2xl ${isDarkMode ? "bg-indigo-600" : "bg-indigo-500"}`}>
        <h3 className="text-xl font-bold text-white">Tiket Aktif Terlama</h3>
      </div>
      <div className={`p-6 rounded-b-3xl flex-1 transition-colors duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
      {tickets && tickets.length > 0 ? (
        <ul className="space-y-3">
          {tickets.map((ticket) => (
            <li key={ticket.id_ticket} className="flex items-start space-x-3">
              <div className={`mt-1 h-3 w-3 rounded-full ${ticket.type === 'Incident' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                    <p className={`font-semibold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>{ticket.name}</p>
                    <span className={`text-xs font-mono px-2 py-1 rounded ${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>{ticket.code}</span>
                </div>
                <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{ticket.department}</p>
                <div className={`flex items-center text-xs mt-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                  <Clock className="h-3 w-3 mr-1" />
                  <span>
                    {timeAgo(ticket.created_at)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-8">
          <p className={isDarkMode ? "text-gray-400" : "text-gray-500"}>Tidak ada tiket aktif.</p>
        </div>
      )}
      </div>
    </div>
  );
};

export default OldestTicketsTable;
