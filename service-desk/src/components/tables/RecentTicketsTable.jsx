import React from "react";
import { getStatusClass } from "../../utils/statusColors";

const RecentTicketsTable = ({ tickets, isDarkMode = false }) => (
  <div className={`p-6 rounded-xl shadow-lg border-2 border-indigo-500 transition-colors duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
    <h3 className={`font-bold text-lg mb-4 ${isDarkMode ? "text-gray-100" : "text-gray-800"}`}>Tiket Terbaru</h3>
    <div className="overflow-x-auto">
      <table className={`w-full text-sm text-left ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
        <thead className={`text-xs uppercase ${isDarkMode ? "text-gray-400 bg-gray-700" : "text-gray-700 bg-gray-50"}`}>
          <tr>
            <th scope="col" className="px-6 py-3">
              ID Tiket
            </th>
            <th scope="col" className="px-6 py-3">
              Judul
            </th>
            <th scope="col" className="px-6 py-3">
              Status
            </th>
            <th scope="col" className="px-6 py-3">
              Tanggal
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.slice(0, 5).map((ticket) => (
            <tr
              key={ticket.ticketId}
              className={`border-b ${isDarkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-50"}`}
            >
              <th
                scope="row"
                className={`px-6 py-4 font-medium whitespace-nowrap ${isDarkMode ? "text-gray-200" : "text-gray-900"}`}
              >
                {ticket.ticketId}
              </th>
              <td className={`px-6 py-4 ${isDarkMode ? "text-gray-400" : ""}`}>{ticket.title}</td>
              <td className="px-6 py-4">
                <span className={getStatusClass(ticket.status)}>
                  {ticket.status}
                </span>
              </td>
              <td className={`px-6 py-4 ${isDarkMode ? "text-gray-400" : ""}`}>
                {new Date(ticket.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default RecentTicketsTable;
